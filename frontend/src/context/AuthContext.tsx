// import { createContext, useContext, useState, useEffect, type ReactNode,  } from 'react';
// import api from '../lib/api';

// export interface User {
//   _id: string;
//   name: string;
//   email: string;
//   phone: string;
//   shopName?: string;
//   role: 'admin' | 'staff';
//   plan: 'free' | 'premium' | 'pro';
//   planExpiresAt?: string;
//   shopId?: string;
//   token?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   login: (email: string, password: string) => Promise<void>;
//   register: (data: {
//     name: string;
//     email: string;
//     phone: string;
//     password: string;
//     shopName: string;
//   }) => Promise<void>;
//   logout: () => void;
//   upgradePremium: () => Promise<void>;
//   refreshUser: () => Promise<void>;
//   isAdmin: boolean;
//   isPremium: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const token = localStorage.getItem('stallsmart_token');
//     const storedUser = localStorage.getItem('stallsmart_user');
//     if (token && storedUser) {
//       setUser(JSON.parse(storedUser));
//       // Optionally refresh from server
//       api
//         .get('/auth/me')
//         .then((res) => {
//           const updated = { ...res.data, token };
//           setUser(updated);
//           localStorage.setItem('stallsmart_user', JSON.stringify(updated));
//         })
//         .catch(() => {
//           localStorage.removeItem('stallsmart_token');
//           localStorage.removeItem('stallsmart_user');
//           setUser(null);
//         })
//         .finally(() => setLoading(false));
//     } else {
//       setLoading(false);
//     }
//   }, []);

//   const login = async (email: string, password: string) => {
//     const res = await api.post('/auth/login', { email, password });
//     const data = res.data;
//     localStorage.setItem('stallsmart_token', data.token);
//     localStorage.setItem('stallsmart_user', JSON.stringify(data));
//     setUser(data);
//   };

//   const register = async (formData: {
//     name: string;
//     email: string;
//     phone: string;
//     password: string;
//     shopName: string;
//   }) => {
//     const res = await api.post('/auth/register', formData);
//     const data = res.data;
//     localStorage.setItem('stallsmart_token', data.token);
//     localStorage.setItem('stallsmart_user', JSON.stringify(data));
//     setUser(data);
//   };

//   const logout = () => {
//     localStorage.removeItem('stallsmart_token');
//     localStorage.removeItem('stallsmart_user');
//     setUser(null);
//   };

//   const upgradePremium = async () => {
//     const res = await api.post('/auth/upgrade-premium');
//     if (user) {
//       const updated = {
//         ...user,
//         plan: 'premium' as const,
//         planExpiresAt: res.data.planExpiresAt,
//       };
//       setUser(updated);
//       localStorage.setItem('stallsmart_user', JSON.stringify(updated));
//     }
//   };

//   const refreshUser = async () => {
//     const res = await api.get('/auth/me');
//     if (user) {
//       const updated = { ...res.data, token: user.token };
//       setUser(updated);
//       localStorage.setItem('stallsmart_user', JSON.stringify(updated));
//     }
//   };

//   const isAdmin = user?.role === 'admin';
//   const isPremium = user?.plan === 'premium' || user?.plan === 'pro';

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         loading,
//         login,
//         register,
//         logout,
//         upgradePremium,
//         refreshUser,
//         isAdmin,
//         isPremium,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// }

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import api from "../lib/api";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  shopName?: string;
  role: "admin" | "staff";
  plan: "free" | "premium" | "pro";
  planExpiresAt?: string;
  shopId?: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    shopName: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  upgradePremium: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isPremium: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the user's session when the app opens
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = localStorage.getItem("stallsmart_token");

        let accessToken: string;

        if (storedToken) {
          accessToken = storedToken;
        } else {
          const response = await api.post<{ token: string }>("/auth/refresh");

          accessToken = response.data.token;

          if (!accessToken) {
            throw new Error("Refresh response did not contain an access token");
          }

          localStorage.setItem("stallsmart_token", accessToken);
        }

        // Fetch the latest user details
        const res = await api.get<User>("/auth/me");

        const updatedUser: User = {
          ...res.data,
          token: accessToken,
        };

        setUser(updatedUser);
        localStorage.setItem("stallsmart_user", JSON.stringify(updatedUser));
      } catch (error) {
        localStorage.removeItem("stallsmart_token");
        localStorage.removeItem("stallsmart_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async (email: string, password: string) => {
    const res = await api.post<User & { token: string }>("/auth/login", {
      email,
      password,
    });

    const data = res.data;

    localStorage.setItem("stallsmart_token", data.token);
    localStorage.setItem("stallsmart_user", JSON.stringify(data));

    setUser(data);
  };

  // Register
  const register = async (formData: {
    name: string;
    email: string;
    phone: string;
    password: string;
    shopName: string;
  }) => {
    const res = await api.post<User & { token: string }>(
      "/auth/register",
      formData,
    );

    const data = res.data;

    localStorage.setItem("stallsmart_token", data.token);
    localStorage.setItem("stallsmart_user", JSON.stringify(data));

    setUser(data);
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("stallsmart_token");
      localStorage.removeItem("stallsmart_user");
      setUser(null);
    }
  };

  // Upgrade to Premium
  const upgradePremium = async () => {
    const res = await api.post("/auth/upgrade-premium");

    if (user) {
      const updated: User = {
        ...user,
        plan: "premium",
        planExpiresAt: res.data.planExpiresAt,
      };

      setUser(updated);
      localStorage.setItem("stallsmart_user", JSON.stringify(updated));
    }
  };

  // Refresh user details
  const refreshUser = async () => {
    const res = await api.get<User>("/auth/me");

    if (user) {
      const updated: User = {
        ...res.data,
        token: localStorage.getItem("stallsmart_token") ?? undefined,
      };

      setUser(updated);
      localStorage.setItem("stallsmart_user", JSON.stringify(updated));
    }
  };

  const isAdmin = user?.role === "admin";
  const isPremium = user?.plan === "premium" || user?.plan === "pro";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        upgradePremium,
        refreshUser,
        isAdmin,
        isPremium,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
