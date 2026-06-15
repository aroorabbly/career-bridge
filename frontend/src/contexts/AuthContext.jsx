import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('sjp-token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const savedUser = localStorage.getItem('sjp-user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          logout();
        }
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password, role) => {
    const response = await api.post('/auth/login', { email, password, role });
    const { token: newToken, user: userData } = response.data;

    setToken(newToken);
    setUser(userData);
    localStorage.setItem('sjp-token', newToken);
    localStorage.setItem('sjp-user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

    return userData;
  };

  const register = async (data) => {
    const response = await api.post('/auth/register', data);
    // Registration no longer logs the user in immediately. It requires OTP verification.
    return response.data;
  };

  const verifyEmail = async (email, role, otp) => {
    const response = await api.post('/auth/verify-email', { email, role, otp });
    const { token: newToken, user: userData } = response.data;

    setToken(newToken);
    setUser(userData);
    localStorage.setItem('sjp-token', newToken);
    localStorage.setItem('sjp-user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sjp-token');
    localStorage.removeItem('sjp-user');
    delete api.defaults.headers.common['Authorization'];
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, verifyEmail, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
