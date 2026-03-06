import React, { useState } from 'react';
import { X, Users, Globe, User, Check, AlertTriangle } from 'lucide-react';
import Cookies from 'js-cookie'; // Import js-cookie

interface WelcomeModalProps {
  onClose: () => void;
}

// Define the structure of the user object for clarity
interface User {
  id: string;
  username: string;
  gender: string;
  country: string;
  // ... other properties you might add later
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
  const [step, setStep] = useState<'info' | 'guidelines'>('info');
  const [formData, setFormData] = useState({
    username: '',
    gender: '',
    country: '',
    agreedToGuidelines: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isCheckingUsername, setIsCheckingUsername] = useState(false); // To show loading state

  const countries = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 
    'France', 'Japan', 'South Korea', 'Brazil', 'India','Srilanka', 'Other'
  ];

  const genders = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

  const validateInfoForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    
    if (!formData.gender) newErrors.gender = 'Please select your gender';
    if (!formData.country) newErrors.country = 'Please select your country';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // This function will now handle the entire user creation process.
  const handleCreateUser = async () => {
    if (!validateInfoForm()) return;
    setIsCheckingUsername(true);
    setErrors({});

    try {
        const response = await fetch('http://localhost:3001/create-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: formData.username,
                gender: formData.gender,
                country: formData.country,
            }),
        });

        const data: User & { error?: string } = await response.json();

        if (!response.ok) {
            // If the server sends an error (e.g., from validation)
            throw new Error(data.error ?? 'Failed to create user.');
        }

        // --- SUCCESS ---
        // 1. Set the unique user ID in a cookie
        Cookies.set('userId', data.id, { expires: 7 }); // Expires in 7 days

        // 2. Move to the next step
        setStep('guidelines');

    } catch (error) {
        console.error("Error creating user:", error);
        setErrors({ username: 'Could not create user. Please try again.' });
    } finally {
        setIsCheckingUsername(false);
    }
  };

  const handleFinalSubmit = () => {
    if (formData.agreedToGuidelines) {
      // The user is already created, we just close the modal.
      // The main app will read the cookie and authenticate with socket.
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl p-8 w-full max-w-md transform animate-in fade-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Welcome to SwiftChat
          </h1>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200 p-2 hover:bg-gray-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'info' ? (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-8 h-8 text-white" />
              </div>
              <p className="text-gray-300">Let's get you started with anonymous chatting</p>
            </div>

            <div className="space-y-4">
               {/* Username Input */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <User className="w-4 h-4 mr-2" />
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="Enter your username"
                />
                {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username}</p>}
              </div>
              
              {/* Gender and Country Selects (unchanged) */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <Users className="w-4 h-4 mr-2" />
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                >
                  <option value="">Select gender</option>
                  {genders.map(gender => (
                    <option key={gender} value={gender}>{gender}</option>
                  ))}
                </select>
                {errors.gender && <p className="text-red-400 text-xs mt-1">{errors.gender}</p>}
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <Globe className="w-4 h-4 mr-2" />
                  Country
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                >
                  <option value="">Select country</option>
                  {countries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
                {errors.country && <p className="text-red-400 text-xs mt-1">{errors.country}</p>}
              </div>
            </div>

            <button
              onClick={handleCreateUser}
              disabled={isCheckingUsername}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCheckingUsername ? 'Creating user...' : 'Continue'}
            </button>
          </div>
        ) : (
          // Guidelines Step (Logic now uses handleFinalSubmit)
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Community Guidelines</h2>
              <p className="text-gray-300 text-sm">Please read and agree to our guidelines</p>
            </div>

            <div className="bg-gray-800/50 rounded-xl p-4 space-y-3 max-h-48 overflow-y-auto">
              <div className="text-sm text-gray-300 space-y-2">
                  <p><strong className="text-blue-400">• Be Respectful:</strong> Treat all users with kindness and respect.</p>
                  <p><strong className="text-blue-400">• No Spam:</strong> Avoid repetitive or promotional messages.</p>
                  <p><strong className="text-blue-400">• No Harassment:</strong> Any form of bullying or harassment is prohibited.</p>
                  <p><strong className="text-blue-400">• Safe Content:</strong> Keep conversations appropriate for all ages.</p>
                  <p><strong className="text-blue-400">• Report Issues:</strong> Use the report function for violations.</p>
                  <p><strong className="text-red-400">• Consequences:</strong> Users with 5+ reports will be automatically banned.</p>
              </div>
            </div>

            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={formData.agreedToGuidelines}
                  onChange={(e) => setFormData({...formData, agreedToGuidelines: e.target.checked})}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                  formData.agreedToGuidelines 
                    ? 'bg-blue-500 border-blue-500' 
                    : 'border-gray-400 group-hover:border-blue-400'
                }`}>
                  {formData.agreedToGuidelines && <Check className="w-3 h-3 text-white" />}
                </div>
              </div>
              <span className="text-gray-300 text-sm">I agree to the community guidelines</span>
            </label>

            <button
              onClick={handleFinalSubmit}
              disabled={!formData.agreedToGuidelines}
              className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-3 rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-[1.02] font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              Enter Chat Rooms
            </button>
          </div>
        )}
      </div>
    </div>
  );
};