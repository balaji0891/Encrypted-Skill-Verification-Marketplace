import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useMetaMask } from "@/hooks/use-metamask";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  walletAddress: string | null;
  isWalletConnected: boolean;
  isMetaMaskInstalled: boolean;
  connectWallet: (userType: "freelancer" | "employer") => Promise<void>;
  disconnectWallet: () => void;
  walletError: string | null;
  clearWalletError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const metaMask = useMetaMask();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkWallet() {
      const storedWallet = localStorage.getItem("walletAddress");
      const storedUserType = localStorage.getItem("userType");

      if (!storedWallet || !storedUserType || !metaMask.isConnected) {
        setIsLoading(false);
        return;
      }

      if (metaMask.account?.toLowerCase() !== storedWallet.toLowerCase()) {
        localStorage.removeItem("walletAddress");
        localStorage.removeItem("userType");
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const nonceResponse = await fetch(`/api/auth/nonce/${storedWallet}`);
        if (!nonceResponse.ok) {
          throw new Error("Failed to fetch nonce");
        }
        const { nonce } = await nonceResponse.json();

        const message = `Sign this message to authenticate with FHEVM SkillMatch.\n\nWallet: ${storedWallet}\nRole: ${storedUserType}\nNonce: ${nonce}\nTimestamp: ${Date.now()}\n\nThis signature proves you own this wallet address.`;
        
        const signature = await metaMask.signMessage(message);
        
        if (!signature) {
          localStorage.removeItem("walletAddress");
          localStorage.removeItem("userType");
          setIsLoading(false);
          return;
        }

        const response = await apiRequest("POST", "/api/auth/connect", {
          walletAddress: storedWallet,
          userType: storedUserType,
          signature,
          message,
          nonce,
        });
        const userData = await response.json();
        setUser(userData);
      } catch (error) {
        console.error("Failed to re-authenticate", error);
        localStorage.removeItem("walletAddress");
        localStorage.removeItem("userType");
        setUser(null);
      }
      
      setIsLoading(false);
    }

    if (metaMask.isConnected) {
      checkWallet();
    } else {
      setIsLoading(false);
    }
  }, [metaMask.isConnected, metaMask.account]);

  const connectWallet = async (userType: "freelancer" | "employer") => {
    setIsLoading(true);
    
    try {
      const walletAddress = await metaMask.connect();
      
      if (!walletAddress) {
        setIsLoading(false);
        return;
      }

      const nonceResponse = await fetch(`/api/auth/nonce/${walletAddress}`);
      if (!nonceResponse.ok) {
        throw new Error("Failed to fetch nonce");
      }
      const { nonce } = await nonceResponse.json();

      const message = `Sign this message to authenticate with FHEVM SkillMatch.\n\nWallet: ${walletAddress}\nRole: ${userType}\nNonce: ${nonce}\nTimestamp: ${Date.now()}\n\nThis signature proves you own this wallet address.`;
      
      const signature = await metaMask.signMessage(message);

      if (!signature) {
        setIsLoading(false);
        return;
      }

      const response = await apiRequest("POST", "/api/auth/connect", {
        walletAddress,
        userType,
        signature,
        message,
        nonce,
      });
      
      const userData = await response.json();
      setUser(userData);
      
      localStorage.setItem("walletAddress", walletAddress);
      localStorage.setItem("userType", userType);
    } catch (error) {
      console.error("Failed to connect wallet", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    localStorage.removeItem("walletAddress");
    localStorage.removeItem("userType");
    setUser(null);
    metaMask.disconnect();
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isLoading || metaMask.isConnecting,
        walletAddress: metaMask.account,
        isWalletConnected: metaMask.isConnected,
        isMetaMaskInstalled: metaMask.isInstalled,
        connectWallet,
        disconnectWallet,
        walletError: metaMask.error,
        clearWalletError: metaMask.clearError,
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
