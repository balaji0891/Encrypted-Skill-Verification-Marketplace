import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/contexts/auth-context";
import { Users, Briefcase, Wallet, AlertCircle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

interface WalletConnectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletConnectDialog({ open, onOpenChange }: WalletConnectDialogProps) {
  const [selectedType, setSelectedType] = useState<"freelancer" | "employer" | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const { connectWallet, isMetaMaskInstalled, walletError, clearWalletError } = useAuth();
  const [, setLocation] = useLocation();

  const handleConnect = async (userType: "freelancer" | "employer") => {
    setIsConnecting(true);
    setSelectedType(userType);
    clearWalletError();

    try {
      await connectWallet(userType);
      onOpenChange(false);
      setLocation(`/${userType}/dashboard`);
    } catch (error) {
      console.error("Connection failed:", error);
    } finally {
      setIsConnecting(false);
    }
  };

  if (!isMetaMaskInstalled) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent data-testid="dialog-wallet-connect">
          <DialogHeader>
            <DialogTitle>MetaMask Required</DialogTitle>
            <DialogDescription>
              To use this application, you need to have MetaMask installed in your browser.
            </DialogDescription>
          </DialogHeader>
          
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please install MetaMask from{" "}
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
              >
                metamask.io
              </a>{" "}
              and refresh this page.
            </AlertDescription>
          </Alert>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-close-dialog">
              Close
            </Button>
            <Button asChild data-testid="button-install-metamask">
              <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
                <Wallet className="h-4 w-4 mr-2" />
                Install MetaMask
              </a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-wallet-connect">
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>
            Choose your role and connect your wallet to get started
          </DialogDescription>
        </DialogHeader>

        {walletError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{walletError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3 pt-4">
          <Button
            size="lg"
            className="w-full gap-3 justify-start"
            onClick={() => handleConnect("freelancer")}
            disabled={isConnecting}
            data-testid="button-connect-freelancer"
          >
            {isConnecting && selectedType === "freelancer" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Users className="h-5 w-5" />
            )}
            <div className="text-left flex-1">
              <div className="font-semibold">I'm a Freelancer</div>
              <div className="text-xs text-muted-foreground font-normal">
                Find jobs and showcase your skills
              </div>
            </div>
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="w-full gap-3 justify-start"
            onClick={() => handleConnect("employer")}
            disabled={isConnecting}
            data-testid="button-connect-employer"
          >
            {isConnecting && selectedType === "employer" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Briefcase className="h-5 w-5" />
            )}
            <div className="text-left flex-1">
              <div className="font-semibold">I'm an Employer</div>
              <div className="text-xs text-muted-foreground font-normal">
                Post jobs and find talent
              </div>
            </div>
          </Button>
        </div>

        <div className="pt-4 text-xs text-muted-foreground text-center">
          <p>By connecting, you agree to sign a message to verify wallet ownership.</p>
          <p className="mt-1">This signature is cryptographic proof of your identity and is required for authentication.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
