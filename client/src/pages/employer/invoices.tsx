import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Loader2, FileText, ExternalLink } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { InvoiceWithDetails } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMetaMask } from "@/hooks/use-metamask";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ethers } from "ethers";

const USDC_SEPOLIA = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
const USDC_DECIMALS = 6;

const USDC_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

export default function EmployerInvoices() {
  const { user } = useAuth();
  const { toast } = useToast();
  const metaMask = useMetaMask();

  const { data: invoices = [], isLoading } = useQuery<InvoiceWithDetails[]>({
    queryKey: ["/api/invoices/employer", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const res = await fetch(`/api/invoices/employer/${user.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user?.id
  });

  const payMutation = useMutation({
    mutationFn: async ({ invoiceId, freelancerAddress, amount }: { invoiceId: string, freelancerAddress: string, amount: string }) => {
      try {
        console.log("Starting payment for invoice:", invoiceId);
        console.log("Payment details:", { freelancerAddress, amount });
        
        if (!window.ethereum) throw new Error("MetaMask not found");
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        console.log("Signer obtained:", await signer.getAddress());
        
        const usdcContract = new ethers.Contract(USDC_SEPOLIA, USDC_ABI, signer);

        const amountInUSDC = ethers.parseUnits(amount, USDC_DECIMALS);
        console.log("Amount in USDC units:", amountInUSDC.toString());
        
        console.log("Initiating USDC transfer...");
        const tx = await usdcContract.transfer(freelancerAddress, amountInUSDC);
        console.log("Transaction sent:", tx.hash);
        
        console.log("Waiting for transaction confirmation...");
        const receipt = await tx.wait();
        console.log("Transaction receipt:", receipt);

        if (!receipt) {
          throw new Error("Transaction failed - no receipt");
        }

        console.log("Calling backend API to record payment...");
        console.log("Transaction hash:", receipt.hash);
        
        await apiRequest("POST", `/api/invoices/${invoiceId}/pay`, {
          transactionHash: receipt.hash,
        });
        
        console.log("Payment successfully recorded on backend");
        return receipt.hash;
      } catch (error) {
        console.error("Payment error:", error);
        throw error;
      }
    },
    onSuccess: (txHash) => {
      toast({
        title: "Payment Successful",
        description: `Transaction: ${txHash.slice(0, 10)}...`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices/employer"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Invoices to Pay</h1>
        <p className="text-muted-foreground mt-2">
          Review and pay freelancer invoices using USDC
        </p>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Invoices</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              You don't have any invoices to pay yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {invoices.map((invoice) => (
            <Card key={invoice.id} className="hover-elevate" data-testid={`invoice-card-${invoice.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <CardTitle className="text-xl">{invoice.application.job.title}</CardTitle>
                    <CardDescription>
                      Freelancer: {invoice.application.profile.user.walletAddress.slice(0, 6)}...{invoice.application.profile.user.walletAddress.slice(-4)}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${invoice.amount}
                    </div>
                    <Badge variant={invoice.status === "paid" ? "default" : "secondary"}>
                      {invoice.status === "paid" ? "Paid" : "Pending"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Hours Worked</div>
                    <div className="font-semibold">{invoice.hours} hours</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Created</div>
                    <div className="text-sm">{formatDistanceToNow(new Date(invoice.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
                {invoice.description && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Description</div>
                    <p className="text-sm">{invoice.description}</p>
                  </div>
                )}
                {invoice.status === "pending" ? (
                  <Button 
                    onClick={() => payMutation.mutate({
                      invoiceId: invoice.id,
                      freelancerAddress: invoice.application.profile.user.walletAddress,
                      amount: invoice.amount,
                    })}
                    disabled={payMutation.isPending}
                    className="w-full"
                    data-testid={`button-pay-${invoice.id}`}
                  >
                    {payMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <DollarSign className="h-4 w-4 mr-2" />
                        Pay ${invoice.amount} in USDC
                      </>
                    )}
                  </Button>
                ) : (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Transaction Hash</div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted p-2 rounded flex-1 overflow-x-auto">
                        {invoice.transactionHash}
                      </code>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`https://sepolia.etherscan.io/tx/${invoice.transactionHash}`, '_blank')}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
