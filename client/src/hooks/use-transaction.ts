import { useState } from "react";
import { useMetaMask } from "./use-metamask";
import { useAuth } from "@/contexts/auth-context";

async function hashData(data: any): Promise<string> {
  const encoder = new TextEncoder();
  const dataString = JSON.stringify(data, Object.keys(data).sort());
  const dataBytes = encoder.encode(dataString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBytes);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function useTransaction() {
  const metaMask = useMetaMask();
  const { user } = useAuth();
  const [isRequesting, setIsRequesting] = useState(false);

  const requestTransactionSignature = async (
    action: string,
    data: any,
    description?: string
  ): Promise<{ signature: string; message: string; nonce: string; dataHash: string } | null> => {
    if (!metaMask.account || !user) {
      throw new Error("Wallet not connected");
    }

    setIsRequesting(true);

    try {
      const nonceResponse = await fetch(`/api/auth/nonce/${metaMask.account}`);
      if (!nonceResponse.ok) {
        throw new Error("Failed to fetch nonce");
      }
      const { nonce } = await nonceResponse.json();

      const dataHash = await hashData(data);
      const timestamp = Date.now();
      
      let message = `Transaction: ${action}\nWallet: ${metaMask.account}\nNonce: ${nonce}\nTimestamp: ${timestamp}\nData Hash: ${dataHash}`;
      
      if (description) {
        message += `\n\n${description}`;
      }

      message += `\n\nBy signing this message, you authorize this transaction.`;

      const signature = await metaMask.signMessage(message);

      if (!signature) {
        return null;
      }

      return { signature, message, nonce, dataHash };
    } catch (error) {
      console.error("Transaction signature error:", error);
      throw error;
    } finally {
      setIsRequesting(false);
    }
  };

  return {
    requestTransactionSignature,
    isRequesting,
  };
}
