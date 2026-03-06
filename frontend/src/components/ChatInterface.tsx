import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import { RoomSelector } from './RoomSelector';
import { ChatArea } from './ChatArea';
//import { UserList } from './UserList';
import { ReportModal } from './ReportModal';

// --- INTERFACE DEFINITIONS (Updated) ---
// These interfaces now match the data structure from your backend.

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  userCount: number;
  icon: string;
  color: string;
}

export interface Message {
  id: string;
  username: string;
  content: string;
  timestamp: string; // Backend sends ISO strings, which are parsed later
  gender: string;
  country: string;
  reputationLevel: number;
  reportCount: number;
  userId: string; // Crucial for identifying the message author
}

export interface User {
  id: string; // The user's unique push ID
  username: string;
  gender: string;
  country: string;
  reputationLevel: number;
  reportCount: number;
  isOnline: boolean;
}

// --- STATIC DATA ---
const defaultRooms: ChatRoom[] = [
  { id: 'sports', name: 'Sports Talk', description: 'Discuss your favorite sports', userCount: 0, icon: '⚽', color: 'from-green-500 to-emerald-600' },
  { id: 'tech', name: 'Tech Hub', description: 'All things technology', userCount: 0, icon: '💻', color: 'from-blue-500 to-cyan-600' },
  { id: 'random', name: 'Random Chat', description: 'Talk about anything', userCount: 0, icon: '🎲', color: 'from-purple-500 to-pink-600' },
  { id: 'gaming', name: 'Gaming Zone', description: 'Gaming discussions', userCount: 0, icon: '🎮', color: 'from-red-500 to-orange-600' },
  { id: 'music', name: 'Music Lounge', description: 'Share your favorite tunes', userCount: 0, icon: '🎵', color: 'from-indigo-500 to-purple-600' },
  { id: 'movies', name: 'Movie Night', description: 'Film and TV discussions', userCount: 0, icon: '🎬', color: 'from-yellow-500 to-red-600' }
];

const SOCKET_SERVER_URL = "http://localhost:3001"; // Your backend URL

export const ChatInterface: React.FC = () => {
  // --- STATE MANAGEMENT ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom>(defaultRooms[0]);
  
  // States are now initialized as empty, to be filled by the backend.
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reportModal, setReportModal] = useState<{ show: boolean; targetUser?: string }>({ show: false });

  // Use a ref to hold the socket instance to prevent re-renders.
  const socket = useRef<Socket | null>(null);

  // --- EFFECT FOR SOCKET CONNECTION AND AUTHENTICATION ---
  useEffect(() => {
    // Connect to the socket server
    socket.current = io(SOCKET_SERVER_URL);
    
    // 1. Get user ID from cookie
    const userId = Cookies.get('userId');

    // 2. Authenticate the user if the ID exists
    if (userId) {
      socket.current.emit('authenticate', userId);
    } else {
      // Handle case where user is not logged in (e.g., redirect)
      console.error("Authentication failed: No user ID in cookie.");
      // You might want to show the WelcomeModal again here.
    }

    // --- SOCKET EVENT LISTENERS ---
    
    // A. Fired when authentication is successful
    socket.current.on('userRegistered', (user: User) => {
      setCurrentUser(user);
    });
    
    // B. Fired when the server provides the initial data for a room
    socket.current.on('initialRoomData', (data: { messages: Message[], users: User[] }) => {
      setMessages(data.messages);
      setUsers(data.users);
    });

    // C. Fired when a new message is received in the current room
    socket.current.on('receiveMessage', (newMessage: Message) => {
      setMessages(prev => [...prev, newMessage]);
    });

    // D. Fired whenever the user list changes (connect, disconnect, report)
    socket.current.on('usersUpdated', (allUsers: User[]) => {
      setUsers(allUsers);
    });

     // --- ADDED: Listener for action failures (like being banned) ---
    socket.current.on('actionFailed', (error: { message: string }) => {
      // This will show the native browser alert dialog
      alert(error.message); 
    });

// Cleanup on component unmount
    return () => {
      socket.current?.disconnect();
    };

  }, []); // Empty dependency array ensures this runs only once on mount.

  // --- EFFECT FOR JOINING A ROOM ---
  useEffect(() => {
    // This effect runs whenever the user is identified or selects a new room.
    if (currentUser && socket.current) {
      setMessages([]); // Clear messages from the previous room
      socket.current.emit('joinRoom', { userId: currentUser.id, roomId: selectedRoom.id });
    }
  }, [selectedRoom, currentUser]); // Dependencies: selectedRoom and currentUser


  // --- EVENT HANDLERS ---

  const handleSendMessage = (content: string) => {
    if (!currentUser || !socket.current || !content.trim()) return;

    // The 'sendMessage' event now sends all necessary data to the backend.
    socket.current.emit('sendMessage', {
      userId: currentUser.id,
      roomId: selectedRoom.id,
      content: content.trim()
    });
  };




  
  const handleReportUser = (username: string, reason: string) => {
    if (!currentUser || !socket.current) return;
    
    console.log(`Reporting ${username} for: ${reason}`);

    // The 'reportUser' event lets the backend handle the logic.
    socket.current.emit('reportUser', { 
      reportingUserId: currentUser.id, 
      targetUsername: username 
    });

    setReportModal({ show: false });
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-black">
      <div className="lg:w-80 lg:h-full border-b lg:border-r border-gray-800">
        <RoomSelector 
          rooms={defaultRooms}
          selectedRoom={selectedRoom}
          onRoomSelect={setSelectedRoom}
        />
      </div>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div className="flex-1 flex flex-col">
          <ChatArea 
            room={selectedRoom}
            messages={messages}
            currentUser={currentUser} // Pass currentUser to ChatArea
            onSendMessage={handleSendMessage}
            onReportUser={(username) => setReportModal({ show: true, targetUser: username })}
          />
        </div>

    
      </div>

      {reportModal.show && (
        <ReportModal
          targetUser={reportModal.targetUser || ''}
          onReport={handleReportUser}
          onClose={() => setReportModal({ show: false })}
        />
      )}
    </div>
  );
};