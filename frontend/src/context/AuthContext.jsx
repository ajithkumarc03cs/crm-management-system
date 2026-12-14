
import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('crm_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem('crm_access_token')
  );

  const login = async (username, password) => {
    const response = await api.post('token/', {
      username,
      password,
    });

    const { access, refresh } = response.data;

    localStorage.setItem('crm_access_token', access);
    localStorage.setItem('crm_refresh_token', refresh);

    const dashboardResponse = await api.get('dashboard/');

    const userData = {
      username,
      role: dashboardResponse.data.role,
    };

    localStorage.setItem('crm_user', JSON.stringify(userData));

    setUser(userData);
    setIsAuthenticated(true);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem('crm_access_token');
    localStorage.removeItem('crm_refresh_token');
    localStorage.removeItem('crm_user');

    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
