
import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

const AuthContext = createContext();

// Uses Render in production and localhost during development
const API_BASE = `${
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
}/api`;

// Demo fallback accounts for offline testing
const DEMO_ACCOUNTS = {
  customer: {
    id: "usr-customer-1",
    name: "Aria Montgomery",
    email: "customer@shecommerce.com",
    role: "customer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
  },
  seller: {
    id: "usr-seller-1",
    name: "Meera Patel",
    email: "meera@saffronsage.com",
    role: "seller",
    businessName: "Saffron & Sage Botanicals",
    craftCategory: "Natural Skincare",
    isVerified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
  },
  admin: {
    id: "usr-admin-1",
    name: "Kavita Rao",
    email: "admin@shecommerce.com",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    () => localStorage.getItem('shecommerce_token') || null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verify stored token on initial load
  useEffect(() => {
    async function initAuth() {
      const storedToken = localStorage.getItem('shecommerce_token');

      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setToken(storedToken);
        } else {
          logout();
        }
      } catch (err) {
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
  }, []);

  const login = async (email, password) => {
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('shecommerce_token', data.token);
      localStorage.setItem(
        'shecommerce_user',
        JSON.stringify(data.user)
      );

      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      setError(err.message);

      return {
        success: false,
        error: err.message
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
        body: JSON.stringify(userData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('shecommerce_token', data.token);
      localStorage.setItem(
        'shecommerce_user',
        JSON.stringify(data.user)
      );

      return {
        success: true,
        user: data.user,
        message: data.message
      };
    } catch (err) {
      setError(err.message);

      return {
        success: false,
        error: err.message
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('shecommerce_token');
    localStorage.removeItem('shecommerce_user');
  };

  // Demo account login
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

    if (!creds) return;

    try {
      const res = await login(creds.email, creds.password);

      if (!res.success) {
        const demoUser = DEMO_ACCOUNTS[role];

        setUser(demoUser);
        setToken(`mock_jwt_${role}`);

        localStorage.setItem(
          'shecommerce_user',
          JSON.stringify(demoUser)
        );
      }
    } catch {
      const demoUser = DEMO_ACCOUNTS[role];

      setUser(demoUser);
      setToken(`mock_jwt_${role}`);

      localStorage.setItem(
        'shecommerce_user',
        JSON.stringify(demoUser)
      );
    }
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
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
}
