import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('placify_token');
    const savedUser = localStorage.getItem('placify_user');
    const savedRole = localStorage.getItem('placify_role');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      setRole(savedRole);
    }
    setLoading(false);
  }, []);

  const login = async (email, password, selectedRole) => {
    const { data } = await API.post('/auth/login', { email, password, role: selectedRole });
    localStorage.setItem('placify_token', data.token);
    localStorage.setItem('placify_user', JSON.stringify(data.user));
    localStorage.setItem('placify_role', data.role);
    setUser(data.user);
    setRole(data.role);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('placify_token');
    localStorage.removeItem('placify_user');
    localStorage.removeItem('placify_role');
    setUser(null);
    setRole(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('placify_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
