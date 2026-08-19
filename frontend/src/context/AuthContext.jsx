import { createContext, useContext, useEffect, useState } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('studytimer_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('studytimer_token');
    if (!token) {
      setLoading(false);
      return;
    }
    client
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('studytimer_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('studytimer_token');
        localStorage.removeItem('studytimer_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (token, userData) => {
    localStorage.setItem('studytimer_token', token);
    localStorage.setItem('studytimer_user', JSON.stringify(userData));
    setUser(userData);
  };

  const signup = async (name, email, password) => {
    const res = await client.post('/auth/signup', { name, email, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const login = async (email, password) => {
    const res = await client.post('/auth/login', { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('studytimer_token');
    localStorage.removeItem('studytimer_user');
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('studytimer_user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
