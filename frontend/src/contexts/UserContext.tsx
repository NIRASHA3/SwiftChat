import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  username: string;
  gender: string;
  country: string;
  reputationLevel: number;
  reportCount: number;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User) => void;
  updateUserReputation: (username: string, increment: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const updateUserReputation = (username: string, increment: boolean) => {
    // This would connect to your backend to update user reputation
    console.log(`Updating reputation for ${username}:`, increment ? '+1 report' : '-1 report');
  };

  return (
    <UserContext.Provider value={{ user, setUser, updateUserReputation }}>
      {children}
    </UserContext.Provider>
  );
};