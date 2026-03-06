import React, { useState, useRef, useEffect } from 'react';
import { Send, MoreVertical, Flag, Shield, } from 'lucide-react';
// 1. Import the 'User' interface to use it in the component's props.
import { ChatRoom, Message, User } from './ChatInterface';

interface ChatAreaProps {
  room: ChatRoom;
  messages: Message[];
  // 2. Add 'currentUser' to the props. It can be null initially.
  currentUser: User | null;
  onSendMessage: (content: string) => void;
  onReportUser: (username: string) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  room,
  messages,
  currentUser, // Destructure the new prop
  onSendMessage,
  onReportUser
}) => {
  const [message, setMessage] = useState('');
  const [showUserMenu, setShowUserMenu] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const getReputationColor = (level: number, reportCount: number) => {
    if (reportCount >= 3) return 'text-red-400';
    if (level >= 90) return 'text-green-400';
    if (level >= 70) return 'text-yellow-400';
    return 'text-orange-400';
  };

  const getReputationBadge = (level: number, reportCount: number) => {
    if (reportCount >= 4) return '🚨';
    if (reportCount >= 3) return '⚠️';
    if (level >= 95) return '👑';
    if (level >= 90) return '⭐';
    if (level >= 80) return '✨';
    if (level >= 70) return '💫';
    return '🔸';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Room Header */}
      <div className={`p-4 bg-gradient-to-r ${room.color} border-b border-gray-800`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-2xl mr-3">{room.icon}</span>
            <div>
              <h2 className="text-xl font-bold text-white">{room.name}</h2>
              {/* Note: room.userCount will be updated from backend in a later step */}
              <p className="text-white/80 text-sm">{room.description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-white/20 rounded-full">
              <span className="text-white text-sm font-medium">Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-900 to-black">
        {messages.map((msg) => {
          // 3. Determine if the message is from the logged-in user.
          const isCurrentUser = msg.userId === currentUser?.id;

          return (
            // 4. Use flexbox to align the entire message row left or right.
            <div key={msg.id} className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
              <div className="group animate-in slide-in-from-bottom-2 duration-300 max-w-lg">
                <div className={`flex items-start space-x-3 ${isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {msg.username[0].toUpperCase()}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className={`flex items-center space-x-2 mb-1 ${isCurrentUser ? 'justify-end' : ''}`}>
                      {/* Show user details only if it's NOT the current user */}
                      {!isCurrentUser && (
                        <>
                          <span className="font-semibold text-white">{msg.username}</span>
                          <span className="text-xs">{getReputationBadge(msg.reputationLevel, msg.reportCount)}</span>
                          <span className={`text-xs ${getReputationColor(msg.reputationLevel, msg.reportCount)}`}>
                            {msg.reputationLevel}%
                          </span>
                        </>
                      )}
                       {/* 5. Fix the timestamp by creating a new Date object from the string. */}
                      <span className="text-xs text-gray-500">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    {/* 6. Change bubble color and shape based on the sender. */}
                    <div className={`relative p-3 rounded-2xl ${isCurrentUser ? 'bg-blue-600 rounded-br-md' : 'bg-gray-800 rounded-bl-md'}`}>
                      <p className="text-white">{msg.content}</p>
                    </div>
                  </div>

                  {/* 7. Only show the 'More' menu for other users' messages. */}
                  {!isCurrentUser && (
                    <div className="relative">
                      <button
                        onClick={() => setShowUserMenu(showUserMenu === msg.id ? null : msg.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all duration-200"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {showUserMenu === msg.id && (
                        <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10 min-w-36">
                          <button
                            onClick={() => {
                              onReportUser(msg.username);
                              setShowUserMenu(null);
                            }}
                            className="w-full px-4 py-2 text-left text-red-400 hover:bg-gray-700 rounded-lg flex items-center transition-colors"
                          >
                            <Flag className="w-4 h-4 mr-2" />
                            Report User
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-800 bg-gradient-to-r from-gray-900 to-black">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message in #${room.name}...`}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 pr-12"
              maxLength={500}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">
              {message.length}/500
            </div>
          </div>
          <button
            type="submit"
            disabled={!message.trim()}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] disabled:transform-none flex items-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Shield className="w-3 h-3 mr-1 text-green-400" />
              Anonymous & Secure
            </div>
            <div>Press Enter to send</div>
          </div>
          <div>Messages auto-delete after 24h</div>
        </div>
      </div>
    </div>
  );
};