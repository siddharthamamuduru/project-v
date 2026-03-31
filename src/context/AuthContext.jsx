import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentCity, setCurrentCity] = useState('Nellore City');

  useEffect(() => {
    let watchId;
    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(async (position) => {
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`);
          const data = await res.json();
          const city = data.city || data.locality || 'Nellore City';
          setCurrentCity(city);
          
          setProfile(prev => {
            if (prev) {
              return { ...prev, constituency_name: city };
            }
            return prev;
          });
        } catch (err) {
          console.warn('Location detection failed:', err);
        }
      }, (error) => {
        console.warn('Geolocation watch error:', error);
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  useEffect(() => {
    // MOCK AUTH: Check for a "logged in" session in storage
    const storedUsername = sessionStorage.getItem('ui_mock_username');
    const storedRole = sessionStorage.getItem('ui_mock_role') || 'MLA';
    if (storedUsername) {
      setUser({ id: storedUsername, email: `${storedUsername}@example.com` });
      setProfile({
        full_name: storedUsername.charAt(0).toUpperCase() + storedUsername.slice(1).toLowerCase(),
        constituency_name: currentCity,
        role: storedRole
      });
    }
    setLoading(false);
  }, []);

  const fetchProfile = async (userId) => {
    setLoading(false);
  };

  const signIn = async (username, password, role = 'MLA') => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800)); // Simulate delay
    
    // MOCK SUCCESS: Any username works
    const mockUser = { id: username, email: `${username}@example.com` };
    const mockProfile = { 
        full_name: username.charAt(0).toUpperCase() + username.slice(1).toLowerCase(), 
        constituency_name: currentCity,
        role: role 
    };
    
    setUser(mockUser);
    setProfile(mockProfile);
    sessionStorage.setItem('ui_mock_username', username);
    sessionStorage.setItem('ui_mock_role', role);
    setLoading(false);
    return { data: { user: mockUser }, error: null };
  };

  const signOut = async () => {
    setUser(null);
    setProfile(null);
    sessionStorage.removeItem('ui_mock_username');
    return { error: null };
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
