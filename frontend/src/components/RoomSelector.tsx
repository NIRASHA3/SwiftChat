import React from 'react';
import { Hash, Users, TrendingUp } from 'lucide-react';
import { ChatRoom } from './ChatInterface';

interface RoomSelectorProps {
  rooms: ChatRoom[];
  selectedRoom: ChatRoom;
  onRoomSelect: (room: ChatRoom) => void;
}

export const RoomSelector: React.FC<RoomSelectorProps> = ({
  rooms,
  selectedRoom,
  onRoomSelect
}) => {
  return (
    <div className="h-full bg-gradient-to-b from-gray-900 to-black p-4 overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
          SwiftChat
        </h1>
        <p className="text-gray-400 text-sm">Anonymous chat rooms</p>
      </div>

      <div className="mb-6">  
        <div className="flex items-center mb-3">
          <TrendingUp className="w-4 h-4 text-green-400 mr-2" />
          <h3 className="text-sm font-semibold text-gray-300">Trending Rooms</h3>
        </div>
        
        <div className="space-y-2">
          {rooms.slice(0, 3).map((room) => (
            <button
              key={room.id}
              onClick={() => onRoomSelect(room)}
              className={`w-full p-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] ${
                selectedRoom.id === room.id
                  ? `bg-gradient-to-r ${room.color} text-white shadow-lg`
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-lg mr-3">{room.icon}</span>
                  <div className="text-left">
                    <div className="font-medium text-sm">{room.name}</div>
                    <div className="text-xs opacity-75">{room.description}</div>
                  </div>
                </div>
                <div className="flex items-center text-xs">
                  <Users className="w-3 h-3 mr-1" />
                  {room.userCount}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center mb-3">
          <Hash className="w-4 h-4 text-blue-400 mr-2" />
          <h3 className="text-sm font-semibold text-gray-300">All Rooms</h3>
        </div>
        
        <div className="space-y-2">
          {rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onRoomSelect(room)}
              className={`w-full p-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] ${
                selectedRoom.id === room.id
                  ? `bg-gradient-to-r ${room.color} text-white shadow-lg`
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-lg mr-3">{room.icon}</span>
                  <div className="text-left">
                    <div className="font-medium text-sm">{room.name}</div>
                    <div className="text-xs opacity-75">{room.description}</div>
                  </div>
                </div>
                <div className="flex items-center text-xs">
                  <Users className="w-3 h-3 mr-1" />
                  {room.userCount}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 p-3 bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-xl border border-purple-500/20">
        <div className="text-xs text-purple-200 mb-1">💡 Pro Tip</div>
        <div className="text-xs text-gray-300">Use the report button to keep rooms safe and friendly!</div>
      </div>
    </div>
  );
};