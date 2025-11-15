import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  connectWallet: (walletAddress: string, userType: "freelancer" | "employer") => Promise<void>;
  disconnectWallet: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const stored = localStorage.getItem("walletAddress");
    if (stored) {
      setWalletAddress(stored);
    }
  }, []);

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!walletAddress) {
        setIsLoading(false);
        return;
      }

      const userTypeStored = localStorage.getItem("userType");
      if (userTypeStored) {
        try {
          const response = await apiRequest("POST", "/api/auth/connect", {
            walletAddress,
            userType: userTypeStored,
          });
          const userData = await response.json();
          setUser(userData);
        } catch (error) {
          console.error("Failed to load user", error);
        }
      }
      setIsLoading(false);
    }

    loadUser();
  }, [walletAddress]);

  const connectWallet = async (walletAddress: string, userType: "freelancer" | "employer") => {
    try {
      const response = await apiRequest("POST", "/api/auth/connect", {
        walletAddress,
        userType,
      });
      const userData = await response.json();
      setUser(userData);
      localStorage.setItem("walletAddress", walletAddress);
      localStorage.setItem("userType", userType);
      setWalletAddress(walletAddress);
    } catch (error) {
      throw error;
    }
  };

  const disconnectWallet = () => {
    localStorage.removeItem("walletAddress");
    localStorage.removeItem("userType");
    setWalletAddress(null);
    setUser(null);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
