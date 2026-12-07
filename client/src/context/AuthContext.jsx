import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';

import { API_BASE } from '../config/api';

const AuthContext = createContext();

// Demo fallback accounts for offline testing when backend server is unreachable
const DEMO_ACCOUNTS = {
  customer: {
    id: 'usr-customer-1',
    name: 'Aria Montgomery',
    email: 'customer@shecommerce.com',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    wishlist: ['prod-1', 'prod-3'],
    cart: [],
    shippingAddresses: []
  },
  seller: {
    id: 'usr-seller-1',
    name: 'Meera Patel',
    email: 'meera@saffronsage.com',
    role: 'seller',
    businessName: 'Saffron & Sage Botanicals',
    craftCategory: 'Natural Skincare',
    isVerified: true,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    wishlist: [],
    cart: [],
    shippingAddresses: []
  },
  admin: {
    id: 'usr-admin-1',
    name: 'Kavita Rao',
    email: 'admin@shecommerce.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    wishlist: [],
    cart: [],
    shippingAddresses: []
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem('shecommerce_token') || null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('shecommerce_token');
    localStorage.removeItem('shecommerce_user');
  }, []);

  // Verify stored token on initial load
  useEffect(() => {
    async function initAuth() {
      const storedToken = localStorage.getItem('shecommerce_token');

      if (!storedToken) {
        setLoading(false);
        return;
      }

      // Offline demo token fallback
      if (storedToken.startsWith('mock_jwt_')) {
        const savedUser = localStorage.getItem('shecommerce_user');
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
            setToken(storedToken);
          } catch {
            logout();
          }
        } else {
          logout();
        }
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setToken(storedToken);
          localStorage.setItem('shecommerce_user', JSON.stringify(data.user));
        } else if (res.status === 401 || res.status === 403) {
          logout();
        } else {
          const savedUser = localStorage.getItem('shecommerce_user');
          if (savedUser) {
            try {
              setUser(JSON.parse(savedUser));
            } catch {
              logout();
            }
          }
        }
      } catch {
        // Preserve session across transient network / cold-start errors
        const savedUser = localStorage.getItem('shecommerce_user');
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch {
            logout();
          }
        }
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, [logout]);

  const updateStoredUser = useCallback((updates) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      localStorage.setItem('shecommerce_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const login = async (email, password) => {
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: (email || '').trim().toLowerCase(),
          password
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('shecommerce_token', data.token);
      localStorage.setItem('shecommerce_user', JSON.stringify(data.user));

      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      const isNetworkError = err instanceof TypeError;
      const friendlyMsg = isNetworkError
        ? 'Cannot connect to server. Please check that the backend is online and CORS allows this site.'
        : err.message;
      setError(friendlyMsg);
      return {
        success: false,
        error: friendlyMsg,
        isNetworkError
      };
    }
  };

  const register = async (userData) => {
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...userData,
          name: (userData.name || '').trim(),
          email: (userData.email || '').trim().toLowerCase()
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('shecommerce_token', data.token);
      localStorage.setItem('shecommerce_user', JSON.stringify(data.user));

      return {
        success: true,
        user: data.user,
        message: data.message
      };
    } catch (err) {
      const isNetworkError = err instanceof TypeError;
      const friendlyMsg = isNetworkError
        ? 'Cannot connect to server. Please check that the backend is online and CORS allows this site.'
        : err.message;
      setError(friendlyMsg);
      return {
        success: false,
        error: friendlyMsg
      };
    }
  };

  // Demo account login (only uses offline fallback if backend server is unreachable)
  const loginAsDemo = async (role = 'seller') => {
    const creds = {
      customer: {
        email: 'customer@shecommerce.com',
        password: 'customer123'
      },
      seller: {
        email: 'meera@saffronsage.com',
        password: 'seller123'
      },
      admin: {
        email: 'admin@shecommerce.com',
        password: 'admin123'
      }
    }[role];

    if (!creds) return { success: false };

    const res = await login(creds.email, creds.password);
    if (res.success) {
      return res;
    }

    if (res.isNetworkError) {
      const demoUser = DEMO_ACCOUNTS[role];
      const offlineToken = `mock_jwt_${role}`;
      setUser(demoUser);
      setToken(offlineToken);
      localStorage.setItem('shecommerce_token', offlineToken);
      localStorage.setItem('shecommerce_user', JSON.stringify(demoUser));
      return { success: true, user: demoUser };
    }

    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        error,
        login,
        register,
        logout,
        loginAsDemo,
        updateStoredUser,
        setError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
