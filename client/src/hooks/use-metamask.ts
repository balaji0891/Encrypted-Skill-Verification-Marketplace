import { useState, useEffect, useCallback } from "react";
import { BrowserProvider } from "ethers";

interface MetaMaskEthereum {
  request: (args: { method: string; params?: any[] }) => Promise<any>;
  on?: (event: string, handler: (...args: any[]) => void) => void;
  removeListener?: (event: string, handler: (...args: any[]) => void) => void;
  isMetaMask?: boolean;
}

interface MetaMaskState {
  isConnected: boolean;
  isInstalled: boolean;
  account: string | null;
  chainId: string | null;
  provider: BrowserProvider | null;
  isConnecting: boolean;
  error: string | null;
}

export function useMetaMask() {
  const [state, setState] = useState<MetaMaskState>({
    isConnected: false,
    isInstalled: false,
    account: null,
    chainId: null,
    provider: null,
    isConnecting: false,
    error: null,
  });

  const getProvider = useCallback((): BrowserProvider | null => {
    if (typeof window === "undefined" || !window.ethereum) {
      return null;
    }
    return new BrowserProvider(window.ethereum as any);
  }, []);

  useEffect(() => {
    const isInstalled = typeof window !== "undefined" && !!window.ethereum;
    setState((prev) => ({ ...prev, isInstalled }));

    if (!isInstalled) return;

    const ethereum = window.ethereum as MetaMaskEthereum;

    const checkExistingConnection = async () => {
      try {
        const provider = getProvider();
        if (!provider) return;

        const accounts = await provider.send("eth_accounts", []);
        if (accounts && accounts.length > 0) {
          const network = await provider.getNetwork();
          setState((prev) => ({
            ...prev,
            isConnected: true,
            account: accounts[0],
            chainId: `0x${network.chainId.toString(16)}`,
            provider,
          }));
        }
      } catch (error) {
        console.error("Failed to check existing connection:", error);
      }
    };

    checkExistingConnection();

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setState((prev) => ({
          ...prev,
          isConnected: false,
          account: null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          isConnected: true,
          account: accounts[0],
        }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      setState((prev) => ({ ...prev, chainId }));
      window.location.reload();
    };

    const handleDisconnect = () => {
      setState((prev) => ({
        ...prev,
        isConnected: false,
        account: null,
      }));
    };

    ethereum.on?.("accountsChanged", handleAccountsChanged);
    ethereum.on?.("chainChanged", handleChainChanged);
    ethereum.on?.("disconnect", handleDisconnect);

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
      ethereum.removeListener?.("disconnect", handleDisconnect);
    };
  }, [getProvider]);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setState((prev) => ({
        ...prev,
        error: "MetaMask is not installed. Please install MetaMask to continue.",
      }));
      return null;
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const provider = getProvider();
      if (!provider) {
        throw new Error("Failed to initialize provider");
      }

      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      const account = accounts[0];

      setState((prev) => ({
        ...prev,
        isConnected: true,
        account,
        chainId: `0x${network.chainId.toString(16)}`,
        provider,
        isConnecting: false,
      }));

      return account;
    } catch (error: any) {
      let errorMessage = "Failed to connect wallet";
      
      if (error.code === 4001) {
        errorMessage = "Connection request rejected. Please try again.";
      } else if (error.code === -32002) {
        errorMessage = "Connection request already pending. Please check MetaMask.";
      }

      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
      }));
      
      return null;
    }
  }, [getProvider]);

  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      isInstalled: state.isInstalled,
      account: null,
      chainId: null,
      provider: null,
      isConnecting: false,
      error: null,
    });
  }, [state.isInstalled]);

  const signMessage = useCallback(
    async (message: string): Promise<string | null> => {
      if (!state.provider || !state.account) {
        setState((prev) => ({
          ...prev,
          error: "Wallet not connected",
        }));
        return null;
      }

      try {
        const signer = await state.provider.getSigner();
        const signature = await signer.signMessage(message);
        return signature;
      } catch (error: any) {
        let errorMessage = "Failed to sign message";
        
        if (error.code === 4001) {
          errorMessage = "Signature request rejected";
        }

        setState((prev) => ({
          ...prev,
          error: errorMessage,
        }));
        
        return null;
      }
    },
    [state.provider, state.account]
  );

  const switchNetwork = useCallback(
    async (chainId: string): Promise<boolean> => {
      if (!window.ethereum) return false;

      try {
        await window.ethereum.request?.({
          method: "wallet_switchEthereumChain",
          params: [{ chainId }],
        });
        return true;
      } catch (error: any) {
        if (error.code === 4902) {
          setState((prev) => ({
            ...prev,
            error: "This network is not available in your MetaMask. Please add it first.",
          }));
        } else {
          setState((prev) => ({
            ...prev,
            error: "Failed to switch network",
          }));
        }
        return false;
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    connect,
    disconnect,
    signMessage,
    switchNetwork,
    clearError,
  };
}

declare global {
  interface Window {
    ethereum?: MetaMaskEthereum;
  }
}
