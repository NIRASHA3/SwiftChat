import React, { useState, useEffect, useRef } from 'react';
import { WelcomeModal } from './components/WelcomeModal';
import { ChatInterface } from './components/ChatInterface';
import { UserProvider } from './contexts/UserContext';

function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <UserProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
        {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}
        {!showWelcome && <ChatInterface />}
      </div>
    </UserProvider>
  );
}

export default App;