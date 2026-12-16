import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('dosey_token'));

  useEffect(() => {
    if (!localStorage.getItem('dosey_token')) return;
    api.get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('dosey_token'))
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = ({ token, user: u }) => {
    localStorage.setItem('dosey_token', token);
    setUser(u);
    return u;
  };

  const login = async (email, password) => handleAuth((await api.post('/auth/login', { email, password })).data);
  const register = async (data) => handleAuth((await api.post('/auth/register', data)).data);
  const logout = () => {
    localStorage.removeItem('dosey_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
