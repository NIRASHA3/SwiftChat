import React, { useState } from 'react';
import { X, Flag, AlertTriangle, Shield } from 'lucide-react';

interface ReportModalProps {
  targetUser: string;
  onReport: (username: string, reason: string) => void;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  targetUser,
  onReport,
  onClose
}) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const reportReasons = [
    { value: 'spam', label: 'Spam or repetitive messages', icon: '📢' },
    { value: 'harassment', label: 'Harassment or bullying', icon: '😠' },
    { value: 'inappropriate', label: 'Inappropriate content', icon: '🚫' },
    { value: 'scam', label: 'Scamming or fraud', icon: '💰' },
    { value: 'hate', label: 'Hate speech', icon: '💔' },
    { value: 'other', label: 'Other (please specify)', icon: '❓' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedReason) {
      const reason = selectedReason === 'other' ? customReason : selectedReason;
      onReport(targetUser, reason);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 to-black border border-red-800/50 rounded-2xl p-6 w-full max-w-md transform animate-in fade-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center mr-3">
              <Flag className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Report User</h2>
              <p className="text-sm text-gray-400">Reporting: {targetUser}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200 p-2 hover:bg-gray-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Reason for reporting:
            </label>
            <div className="space-y-2">
              {reportReasons.map((reason) => (
                <label
                  key={reason.value}
                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                    selectedReason === reason.value
                      ? 'border-red-500 bg-red-500/10 text-red-200'
                      : 'border-gray-700 hover:border-gray-600 text-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason.value}
                    checked={selectedReason === reason.value}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="sr-only"
                  />
                  <span className="text-lg mr-3">{reason.icon}</span>
                  <span className="text-sm">{reason.label}</span>
                </label>
              ))}
            </div>
          </div>

          {selectedReason === 'other' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Please specify:
              </label>
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                rows={3}
                placeholder="Describe the issue..."
                required
              />
            </div>
          )}

          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-yellow-400 mr-2 mt-0.5" />
              <div className="text-sm">
                <div className="text-yellow-200 font-medium mb-1">Report Guidelines</div>
                <div className="text-yellow-200/80">
                  False reports may affect your own reputation. Users with 5+ reports are automatically removed from chat rooms.
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedReason || (selectedReason === 'other' && !customReason.trim())}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              <Shield className="w-4 h-4 mr-2" />
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};