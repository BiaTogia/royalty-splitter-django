"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // null = not logged in
  const router = useRouter();

  // Check LocalStorage on load (persists login on refresh)
  useEffect(() => {
    const validateStoredUser = async () => {
      const currentUser = localStorage.getItem('harmoniq_currentUser');
      if (!currentUser) return;

      try {
        // Verify session is still valid by fetching current user from API.
        // safeFetch uses `credentials: 'include'` so this will succeed only
        // if the browser has a valid session cookie. If it fails, clear
        // persisted user to avoid making authenticated requests with no
        // server-side session.
        const profile = await authAPI.getCurrentUser();
        const userSession = { 
          id: profile.id, 
          name: profile.name || profile.email, 
          email: profile.email, 
          type: profile.type || 'Artist',
          profile_image_url: profile.profile_image_url
        };
        setUser(userSession);
        // Refresh local storage with any updated profile information
        localStorage.setItem('harmoniq_currentUser', JSON.stringify(userSession));
      } catch (err) {
        // Session invalid or expired — remove persisted user
        console.warn('Stored user session invalid, clearing local data');
        localStorage.removeItem('harmoniq_currentUser');
        setUser(null);
      }
    };

    validateStoredUser();
  }, []);

  // Register a new user (calls backend)
  const register = async (name, email, password) => {
    try {
      const data = await authAPI.register(email, password, name);
      // Backend creates a session cookie; no token persisted in localStorage
      // Fetch user profile
      const profile = await authAPI.getCurrentUser();
      const userSession = { 
        id: profile.id, 
        name: profile.name || profile.email, 
        email: profile.email, 
        type: profile.type || 'Artist',
        profile_image_url: profile.profile_image_url
      };
      setUser(userSession);
      localStorage.setItem('harmoniq_currentUser', JSON.stringify(userSession));
      router.push('/dashboard');
      return { success: true };
    } catch (err) {
      // Extract friendly error message from error body if available
      let errorMessage = err.message;
      if (err.body && typeof err.body === 'object') {
        errorMessage = err.body.error || err.body.detail || err.body.message || err.message;
      }
      return { success: false, message: errorMessage };
    }
  };

  // Login existing user (calls backend)
  const login = async (email, password) => {
    try {
      const data = await authAPI.login(email, password);
      // Backend creates a session cookie; no token persisted in localStorage
      const profile = await authAPI.getCurrentUser();
      const userSession = { 
        id: profile.id, 
        name: profile.name || profile.email, 
        email: profile.email, 
        type: profile.type || 'Artist',
        profile_image_url: profile.profile_image_url
      };
      setUser(userSession);
      localStorage.setItem('harmoniq_currentUser', JSON.stringify(userSession));
      router.push('/dashboard');
      return { success: true };
    } catch (err) {
      // Extract friendly error message from error body if available
      let errorMessage = err.message;
      if (err.body && typeof err.body === 'object') {
        errorMessage = err.body.error || err.body.detail || err.body.message || err.message;
      }
      return { success: false, message: errorMessage };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('harmoniq_currentUser');
    router.push('/'); // Auto redirect to home
  };

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    // Persist only non-sensitive profile info locally
    localStorage.setItem('harmoniq_currentUser', JSON.stringify({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      type: updatedUser.type,
      profile_image_url: updatedUser.profile_image_url || null,
    }));
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);