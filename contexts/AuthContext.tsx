'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '@/lib/types';
import { getCurrentUser, setCurrentUser, getUsers, saveUser } from '@/lib/storage';
import { comparePasswords, hashPassword } from '@/lib/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state on mount
  useEffect(() => {
    const savedUser = getCurrentUser();
    setUser(savedUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const users = getUsers();
    const foundUser = users.find(u => u.email === email);

    if (!foundUser) {
      throw new Error('Invalid email or password');
    }

    const passwordMatch = await comparePasswords(password, foundUser.hashedPassword);
    if (!passwordMatch) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    foundUser.lastLogin = new Date();
    saveUser(foundUser);

    setCurrentUser(foundUser);
    setUser(foundUser);
  };

  const logout = () => {
    setCurrentUser(null);
    setUser(null);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user) throw new Error('No user logged in');

    const passwordMatch = await comparePasswords(currentPassword, user.hashedPassword);
    if (!passwordMatch) {
      throw new Error('Current password is incorrect');
    }

    const hashedNewPassword = await hashPassword(newPassword);
    const updatedUser = {
      ...user,
      hashedPassword: hashedNewPassword,
      hasChangedPassword: true,
    };

    saveUser(updatedUser);
    setCurrentUser(updatedUser);
    setUser(updatedUser);
  };

  const setPasswordChanged = (value: boolean) => {
    if (!user) return;
    const updatedUser = { ...user, hasChangedPassword: value };
    saveUser(updatedUser);
    setCurrentUser(updatedUser);
    setUser(updatedUser);
  };

  const updateProfilePhoto = (photoBase64: string) => {
    if (!user) return;
    const updatedUser = { ...user, profilePhoto: photoBase64 };
    saveUser(updatedUser);
    setCurrentUser(updatedUser);
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
    changePassword,
    setPasswordChanged,
    updateProfilePhoto,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
