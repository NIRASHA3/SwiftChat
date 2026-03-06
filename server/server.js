const express = require('express');
const http = require('node:http');
const { Server } = require('socket.io');
const admin = require('firebase-admin');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const crypto = require('node:crypto'); // Import crypto for random string generation
const path = require('node:path');
const fs = require('node:fs');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// --- CONFIGURATION ---
const PORT = process.env.PORT || 3001;
const MESSAGE_EXPIRATION_HOURS = 24;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const FIREBASE_DATABASE_URL = process.env.FIREBASE_DATABASE_URL;

function loadServiceAccount() {
  const jsonValue = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const filePath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

  if (jsonValue) {
    try {
      return JSON.parse(jsonValue);
    } catch {
      throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT_JSON. Ensure it is valid JSON.');
    }
  }

  if (filePath) {
    const resolvedPath = path.resolve(filePath);
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`FIREBASE_SERVICE_ACCOUNT_PATH does not exist: ${resolvedPath}`);
    }
    try {
      const fileContents = fs.readFileSync(resolvedPath, 'utf8');
      return JSON.parse(fileContents);
    } catch {
      throw new Error(`Unable to parse Firebase credentials file at ${resolvedPath}`);
    }
  }

  throw new Error(
    'Firebase credentials not configured. Set FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_SERVICE_ACCOUNT_JSON.'
  );
}

// --- FIREBASE SETUP ---
const serviceAccount = loadServiceAccount();
if (!FIREBASE_DATABASE_URL) {
  throw new Error('Missing FIREBASE_DATABASE_URL in environment variables.');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: FIREBASE_DATABASE_URL
});
const db = admin.database();
console.log('Firebase Admin initialized.');

// --- EXPRESS APP SETUP ---
const app = express();
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
const server = http.createServer(app);

// --- SOCKET.IO SETUP ---
const io = new Server(server, {
  cors: {
    origin: FRONTEND_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// --- DATA REFERENCES ---
const usersRef = db.ref('users');
const roomsRef = db.ref('rooms');

// --- HELPER FUNCTION ---
/**
 * Generates a unique username by appending a random string and checking the database.
 * @param {string} baseUsername - The username provided by the user.
 * @returns {Promise<string>} A unique username.
 */
async function generateUniqueUsername(baseUsername) {
  let uniqueUsername = '';
  let isUnique = false;
  let attempts = 0;

  while (!isUnique && attempts < 10) { // Limit attempts to prevent infinite loops
    const randomString = crypto.randomBytes(5).toString('hex'); // 10 characters
    const potentialUsername = `${baseUsername}-${randomString}`;
    
    const snapshot = await usersRef.orderByChild('username').equalTo(potentialUsername).once('value');
    if (!snapshot.exists()) {
      isUnique = true;
      uniqueUsername = potentialUsername;
    }
    attempts++;
  }

  if (!uniqueUsername) {
    // Fallback in the rare case of 10 collisions
    uniqueUsername = `${baseUsername}-${Date.now()}`;
  }

  return uniqueUsername;
}


// --- API ENDPOINTS ---

// This endpoint replaces the simple check and handles the entire user creation flow
app.post('/create-user', async (req, res) => {
    const { username, gender, country } = req.body;

    // 1. Validate input
    if (!username || username.trim().length < 3 || !gender || !country) {
        return res.status(400).json({ error: 'Invalid data provided. All fields are required.' });
    }

    try {
        // 2. Generate a unique username
        const uniqueUsername = await generateUniqueUsername(username.trim());

        // 3. Create the new user object
        const newUserRef = usersRef.push();
        const userId = newUserRef.key;
        const user = {
            id: userId,
            username: uniqueUsername,
            gender,
            country,
            reportCount: 0,
            reputationLevel: 100,
            isOnline: true, // Set to true initially
        };

        // 4. Save the user to the database
        await newUserRef.set(user);
        
        // 5. Send the created user object back to the frontend
        // This response includes the new unique username and the user ID
        return res.status(201).json(user);

    } catch (error) {
        console.error("Error creating user:", error);
        return res.status(500).json({ error: 'An internal server error occurred.' });
    }
});


// (The old '/check-username' endpoint is no longer needed but is kept here for reference)
app.post('/check-username', async (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }
    const snapshot = await usersRef.orderByChild('username').equalTo(username).once('value');
    if (snapshot.exists()) {
        return res.json({ isAvailable: false });
    }
    return res.json({ isAvailable: true });
});


// --- SOCKET.IO LOGIC ---
const userSockets = {}; 

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // REMOVED 'registerUser' event as it's now handled by the '/create-user' API endpoint.

  // User Reconnection using userId from cookie
  socket.on('authenticate', async (userId) => {
    if (!userId) {
      return socket.emit('authFailed');
    }
    try {
      const userSnapshot = await usersRef.child(userId).once('value');
      if (userSnapshot.exists()) {
        const user = userSnapshot.val();
        user.isOnline = true;
        await usersRef.child(userId).update({ isOnline: true });
        userSockets[userId] = socket.id;
        socket.userId = userId; // Associate userId with the socket
        socket.emit('userRegistered', user); // This event name is kept for consistency in your app
        console.log(`User ${user.username} reconnected.`);
        
        // Notify all clients of user list change on reconnection
        const allUsersSnapshot = await usersRef.once('value');
        const allUsers = [];
        allUsersSnapshot.forEach(snap => {
            allUsers.push({ id: snap.key, ...snap.val() });
        });
        io.emit('usersUpdated', allUsers);

      } else {
        socket.emit('authFailed');
      }
    } catch (error) {
      console.error("Auth error:", error);
      socket.emit('authFailed');
    }
  });

  // ... (rest of your socket.io logic remains the same)
  // Join Room
  socket.on('joinRoom', async ({ userId, roomId }) => {
    if (socket.currentRoom) {
      socket.leave(socket.currentRoom);
    }
    socket.join(roomId);
    socket.currentRoom = roomId;

    // Fetch messages
    const messagesSnapshot = await roomsRef.child(roomId).child('messages').orderByChild('timestamp').limitToLast(50).once('value');
    const messages = [];
    messagesSnapshot.forEach(snap => {
      messages.push({ id: snap.key, ...snap.val() });
    });

    // Fetch users in all rooms to show online status
    const allUsersSnapshot = await usersRef.once('value');
    const allUsers = [];
    allUsersSnapshot.forEach(snap => {
        allUsers.push({ id: snap.key, ...snap.val() });
    });
    
    socket.emit('initialRoomData', { messages, users: allUsers });
    io.emit('usersUpdated', allUsers); // Notify all clients of the user list change
  });

  // Send Message
  socket.on('sendMessage', async ({ userId, roomId, content }) => {
    const userSnapshot = await usersRef.child(userId).once('value');
    if (!userSnapshot.exists()) return;

    const user = userSnapshot.val();
    const newMessage = {
      username: user.username,
      content,
      timestamp: new Date().toISOString(),
      gender: user.gender,
      country: user.country,
      reputationLevel: user.reputationLevel,
      reportCount: user.reportCount,
      userId: userId
    };
    const newMessageRef = await roomsRef.child(roomId).child('messages').push(newMessage);
    io.to(roomId).emit('receiveMessage', { id: newMessageRef.key, ...newMessage });
  });

  // Report User
  socket.on('reportUser', async ({ reportingUserId, targetUsername }) => {
    const targetUserQuery = await usersRef.orderByChild('username').equalTo(targetUsername).limitToFirst(1).once('value');
    if (targetUserQuery.exists()) {
        const [targetUserId, targetUserData] = Object.entries(targetUserQuery.val())[0];
        const newReportCount = (targetUserData.reportCount || 0) + 1;
        
        await usersRef.child(targetUserId).update({ reportCount: newReportCount });

        // Update all users and notify clients
        const allUsersSnapshot = await usersRef.once('value');
        const allUsers = [];
        allUsersSnapshot.forEach(snap => {
            allUsers.push({ id: snap.key, ...snap.val() });
        });
        io.emit('usersUpdated', allUsers);
    }
  });


  // Disconnect
  socket.on('disconnect', async () => {
    console.log(`Socket disconnected: ${socket.id}`);
    if (socket.userId) {
      await usersRef.child(socket.userId).update({ isOnline: false });
      delete userSockets[socket.userId];

      // Notify all clients of user list change
      const allUsersSnapshot = await usersRef.once('value');
      const allUsers = [];
      allUsersSnapshot.forEach(snap => {
          allUsers.push({ id: snap.key, ...snap.val() });
      });
      io.emit('usersUpdated', allUsers);
    }
  });
});

// --- BACKGROUND JOB (Unchanged) ---
setInterval(async () => {
    console.log('Running job to delete old messages...');
    const cutoff = new Date(Date.now() - MESSAGE_EXPIRATION_HOURS * 60 * 60 * 1000).toISOString();
    
    const roomsSnapshot = await roomsRef.once('value');
    if (!roomsSnapshot.exists()) return;

    roomsSnapshot.forEach(roomSnap => {
        const roomId = roomSnap.key;
        const messagesQuery = roomsRef.child(roomId).child('messages').orderByChild('timestamp').endAt(cutoff);
        
        messagesQuery.once('value', snapshot => {
            const updates = {};
            snapshot.forEach(child => {
                updates[child.key] = null;
            });
            if (Object.keys(updates).length > 0) {
                roomsRef.child(roomId).child('messages').update(updates);
                console.log(`Deleted ${Object.keys(updates).length} old messages from room ${roomId}`);
            }
        });
    });
}, 60 * 60 * 1000);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});