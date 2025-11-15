import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Wallet, ChevronDown, LogOut } from "lucide-react";

interface WalletConnectButtonProps {
  walletAddress?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  network?: string;
}

export function WalletConnectButton({
  walletAddress,
  onConnect,
  onDisconnect,
  network = "Sepolia",
}: WalletConnectButtonProps) {
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!walletAddress) {
    return (
      <Button
        onClick={onConnect}
        data-testid="button-connect-wallet"
        className="gap-2"
      >
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="gap-2"
          data-testid="button-wallet-menu"
        >
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {network}
            </Badge>
            <span className="font-mono text-sm">
              {formatAddress(walletAddress)}
            </span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={onDisconnect}
          data-testid="button-disconnect-wallet"
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
