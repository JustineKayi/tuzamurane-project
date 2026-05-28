import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    // Check if user is already logged in
    const storedToken = localStorage.getItem('tuzamurane_token');
    const storedUser = localStorage.getItem('tuzamurane_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save to state
      setToken(data.token);
      setUser(data.user);

      // Save to localStorage
      localStorage.setItem('tuzamurane_token', data.token);
      localStorage.setItem('tuzamurane_user', JSON.stringify(data.user));

      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('tuzamurane_token');
    localStorage.removeItem('tuzamurane_user');
  };

  // Helper to run authenticated requests — always returns parsed JSON
  const fetchWithAuth = async (endpoint, options = {}) => {
    const activeToken = token || localStorage.getItem('tuzamurane_token');
    if (!activeToken) {
      throw new Error('Not authenticated');
    }

    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${activeToken}`,
    };

    // If we're uploading form data, don't set Content-Type to JSON
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 || response.status === 403) {
      // Auto logout if token expires or is invalid
      logout();
      throw new Error('Session expired or unauthorized');
    }

    // Parse JSON body; throw with server message on non-2xx
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    logout,
    fetchWithAuth,
    apiUrl: API_URL
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
