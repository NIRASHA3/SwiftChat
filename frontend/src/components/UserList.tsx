import React from 'react';
import { Users, Crown, AlertTriangle, Circle } from 'lucide-react';
import { User } from './ChatInterface';
// Props definition for UserList component
interface UserListProps {
  users: User[];
}
// Component to display the list of users with their statuses and reputations
export const UserList: React.FC<UserListProps> = ({ users }) => {
  const getReputationColor = (level: number, reportCount: number) => {
    if (reportCount >= 3) return 'text-red-400';
    if (level >= 90) return 'text-green-400';
    if (level >= 70) return 'text-yellow-400';
    return 'text-orange-400';
  };

// Function to get badge based on reputation level and report count
  const getReputationBadge = (level: number, reportCount: number) => {
    if (reportCount >= 4) return '🚨';
    if (reportCount >= 3) return '⚠️';
    if (level >= 95) return '👑';
    if (level >= 90) return '⭐';
    if (level >= 80) return '✨';
    if (level >= 70) return '💫';
    return '🔸';
  };

  const onlineUsers = users.filter(user => user.isOnline);
  const offlineUsers = users.filter(user => !user.isOnline);

  return (
    <div className="h-full bg-gradient-to-b from-gray-900 to-black p-4 overflow-y-auto">
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <Users className="w-4 h-4 text-green-400 mr-2" />
          <h3 className="text-sm font-semibold text-gray-300">Online ({onlineUsers.length})</h3>
        </div>
        
        <div className="space-y-2">
          {onlineUsers.map((user) => (
            <div key={user.username} className="p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors duration-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                      {user.username[0].toUpperCase()}
                    </div>
                    <Circle className="w-3 h-3 text-green-400 fill-current absolute -bottom-0.5 -right-0.5 bg-black rounded-full" />
                  </div>
                  <div className="ml-2">
                    <div className="text-sm font-medium text-white truncate">{user.username}</div>
                    <div className="text-xs text-gray-400">{user.country}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-xs">{getReputationBadge(user.reputationLevel, user.reportCount)}</span>
                  {user.reportCount >= 3 && (
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className={`text-xs ${getReputationColor(user.reputationLevel, user.reportCount)}`}>
                  Reputation: {user.reputationLevel}%
                </span>
                {user.reportCount > 0 && (
                  <span className="text-xs text-red-400">
                    {user.reportCount} reports
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {offlineUsers.length > 0 && (
        <div>
          <div className="flex items-center mb-3">
            <Circle className="w-4 h-4 text-gray-500 mr-2" />
            <h3 className="text-sm font-semibold text-gray-500">Offline ({offlineUsers.length})</h3>
          </div>
          
          <div className="space-y-2">
            {offlineUsers.map((user) => (
              <div key={user.username} className="p-3 rounded-lg bg-gray-900/30 opacity-60">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-gray-400 font-bold text-xs">
                      {user.username[0].toUpperCase()}
                    </div>
                    <div className="ml-2">
                      <div className="text-sm font-medium text-gray-400 truncate">{user.username}</div>
                      <div className="text-xs text-gray-500">{user.country}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs opacity-50">{getReputationBadge(user.reputationLevel, user.reportCount)}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Reputation: {user.reputationLevel}%
                  </span>
                  {user.reportCount > 0 && (
                    <span className="text-xs text-red-500">
                      {user.reportCount} reports
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 p-3 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-lg border border-blue-500/20">
        <div className="text-xs text-blue-200 mb-1">🛡️ Safety First</div>
        <div className="text-xs text-gray-400">Users with high report counts are automatically flagged for review.</div>
      </div>
    </div>
  );
};