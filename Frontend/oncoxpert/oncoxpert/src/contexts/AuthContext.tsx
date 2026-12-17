"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { authAPI } from "@/lib/api";

interface User {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  date_of_birth: string;
  is_doctor: boolean;
  is_patient: boolean;
  is_verified: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isDoctor: boolean;
  isPatient: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // User data is maintained in React state (in-memory)
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;
  const isDoctor = user?.is_doctor || false;
  const isPatient = user?.is_patient || false;

  const login = async (username: string, password: string) => {
    try {
      console.log("🔄 Attempting login for user:", username);

      const response = await authAPI.login(username, password);
      console.log("✅ Login successful, received tokens and user data");

      // Store tokens in cookies (persistent storage)
      Cookies.set("authToken", response.access, { expires: 7 }); // 7 days
      Cookies.set("refreshToken", response.refresh, { expires: 30 }); // 30 days
      console.log("💾 Tokens stored in cookies");

      // Store user data directly from login response
      setUser(response.user);
      Cookies.set("user", JSON.stringify(response.user), { expires: 7 });

      console.log("✅ User data stored:", {
        id: response.user.id,
        username: response.user.username,
        email: response.user.email,
        user_uid: response.user.user_uid,
        is_doctor: response.user.is_doctor,
        is_patient: response.user.is_patient,
        is_verified: response.user.is_verified,
      });

      return response.user;
    } catch (error) {
      console.error("❌ Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log("🔄 Attempting logout for user:", user?.username);
      await authAPI.logout();
      console.log("✅ Backend logout successful");
    } catch (error) {
      console.error("❌ Logout error:", error);
    } finally {
      // Clear user data from state and cookies
      setUser(null);
      Cookies.remove("authToken");
      Cookies.remove("refreshToken");
      Cookies.remove("user");
      console.log("🧹 User data cleared from state and cookies");
    }
  };

  const refreshUser = async () => {
    try {
      console.log("🔄 Fetching user profile...");
      const userData = await authAPI.getUserProfile();

      // Update React state with user data
      setUser(userData);

      // Also store user data in cookies for persistence
      Cookies.set("user", JSON.stringify(userData), { expires: 7 });

      console.log("✅ User profile fetched and stored:", {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        user_uid: userData.user_uid,
        is_doctor: userData.is_doctor,
        is_patient: userData.is_patient,
        is_verified: userData.is_verified,
      });
    } catch (error) {
      console.error("❌ Failed to fetch user profile:", error);
      setUser(null);
      Cookies.remove("authToken");
      Cookies.remove("refreshToken");
      Cookies.remove("user");
    }
  };

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log("🚀 Initializing authentication state...");

        const token = Cookies.get("authToken");
        const savedUser = Cookies.get("user");

        console.log("📋 Found stored data:", {
          hasToken: !!token,
          hasSavedUser: !!savedUser,
        });

        if (token && savedUser) {
          // Verify token is still valid
          try {
            console.log("🔍 Verifying stored token...");
            await authAPI.verifyToken(token);

            // Token is valid, restore user data from cookies to state
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            console.log(
              "✅ Token verified, user restored:",
              parsedUser.username
            );
          } catch {
            console.log("⚠️ Token invalid, attempting refresh...");
            // Token is invalid, try to refresh
            const refreshToken = Cookies.get("refreshToken");
            if (refreshToken) {
              try {
                const response = await authAPI.refreshToken(refreshToken);
                Cookies.set("authToken", response.access, { expires: 7 });
                console.log("🔄 Token refreshed successfully");
                await refreshUser();
              } catch {
                console.log("❌ Token refresh failed, clearing data");
                // Refresh failed, clear everything
                setUser(null);
                Cookies.remove("authToken");
                Cookies.remove("refreshToken");
                Cookies.remove("user");
              }
            } else {
              console.log("❌ No refresh token found, clearing data");
              setUser(null);
              Cookies.remove("authToken");
              Cookies.remove("user");
            }
          }
        } else {
          console.log("📭 No stored authentication data found");
        }
      } catch (error) {
        console.error("❌ Auth initialization error:", error);
        setUser(null);
      } finally {
        setLoading(false);
        console.log("🏁 Authentication initialization complete");
      }
    };

    initializeAuth();
  }, []);

  // Log user state changes
  useEffect(() => {
    if (user) {
      console.log("👤 User state updated:", {
        id: user.id,
        username: user.username,
        email: user.email,
        user_uid: user.user_uid,
        is_doctor: user.is_doctor,
        is_patient: user.is_patient,
        is_verified: user.is_verified,
        isAuthenticated: true,
      });
    } else {
      console.log("👤 User state cleared - no user logged in");
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated,
    isDoctor,
    isPatient,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
