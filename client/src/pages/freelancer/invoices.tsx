import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Clock, Loader2, Plus, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { ApplicationWithDetails, InvoiceWithDetails } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useTransaction } from "@/hooks/use-transaction";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function FreelancerInvoices() {
  const { user, walletAddress } = useAuth();
  const { toast } = useToast();
  const { requestTransactionSignature, isRequesting } = useTransaction();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithDetails | null>(null);
  const [hours, setHours] = useState("");
  const [description, setDescription] = useState("");

  const { data: profile } = useQuery({
    queryKey: ["/api/profiles/user", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const res = await fetch(`/api/profiles/user/${user.id}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!user?.id
  });

  const { data: applications = [] } = useQuery<ApplicationWithDetails[]>({
    queryKey: ["/api/applications/profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const res = await fetch(`/api/applications/profile/${profile.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!profile?.id
  });

  const acceptedApplications = applications.filter(app => app.status === "accepted");

  const { data: invoices = [], isLoading } = useQuery<InvoiceWithDetails[]>({
    queryKey: ["/api/invoices/profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const res = await fetch(`/api/invoices/profile/${profile.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!profile?.id
  });

  const handleCreateInvoice = async () => {
    if (!selectedApplication || !walletAddress) return;

    const hoursNum = parseFloat(hours);
    if (isNaN(hoursNum) || hoursNum <= 0) {
      toast({
        title: "Invalid Hours",
        description: "Please enter valid hours worked",
        variant: "destructive",
      });
      return;
    }

    const rate = JSON.parse(selectedApplication.encryptedProposedRate);
    const amount = (hoursNum * rate).toFixed(2);

    const invoiceData = {
      applicationId: selectedApplication.id,
      hours: Math.round(hoursNum),
      description: description.trim() || `Work completed for ${selectedApplication.job.title}`,
      amount,
    };

    try {
      const txData = await requestTransactionSignature(
        "Create Invoice",
        invoiceData,
        `Invoice for: ${selectedApplication.job.title}\nHours: ${hoursNum}\nAmount: $${amount}`
      );

      if (!txData) return;

      await apiRequest("POST", "/api/invoices", {
        ...invoiceData,
        signature: txData.signature,
        message: txData.message,
        nonce: txData.nonce,
        walletAddress,
        dataHash: txData.dataHash,
      });

      toast({
        title: "Invoice Created",
        description: "Invoice has been sent to the employer",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/invoices/profile"] });
      
      setHours("");
      setDescription("");
      setShowCreateForm(false);
      setSelectedApplication(null);
    } catch (error) {
      console.error("Invoice error:", error);
      toast({
        title: "Failed to Create Invoice",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">My Invoices</h1>
          <p className="text-muted-foreground mt-2">
            Create and manage invoices for accepted applications
          </p>
        </div>
        {acceptedApplications.length > 0 && (
          <Button onClick={() => setShowCreateForm(true)} data-testid="button-create-invoice">
            <Plus className="h-4 w-4 mr-2" />
            Create Invoice
          </Button>
        )}
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Invoices Yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Once your applications are accepted, you can create invoices for completed work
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
                      Employer: {invoice.application.job.user.walletAddress.slice(0, 6)}...{invoice.application.job.user.walletAddress.slice(-4)}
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
                {invoice.transactionHash && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Transaction Hash</div>
                    <code className="text-xs bg-muted p-2 rounded block overflow-x-auto">
                      {invoice.transactionHash}
                    </code>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>
              Generate an invoice for completed work on an accepted application
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label htmlFor="application-select">Select Accepted Application *</Label>
              <div className="grid gap-2 mt-2">
                {acceptedApplications.map((app) => (
                  <Card 
                    key={app.id} 
                    className={`cursor-pointer hover-elevate ${selectedApplication?.id === app.id ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setSelectedApplication(app)}
                    data-testid={`select-application-${app.id}`}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm">{app.job.title}</CardTitle>
                      <CardDescription className="text-xs">
                        Rate: ${JSON.parse(app.encryptedProposedRate)}/hour
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>

            {selectedApplication && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="hours">Hours Worked *</Label>
                  <Input
                    id="hours"
                    type="number"
                    placeholder="e.g., 40"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    data-testid="input-hours"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the work completed..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    data-testid="input-invoice-description"
                  />
                </div>

                {hours && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Total Amount</div>
                    <div className="text-2xl font-bold">
                      ${(parseFloat(hours) * JSON.parse(selectedApplication.encryptedProposedRate)).toFixed(2)}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button 
                    onClick={handleCreateInvoice}
                    disabled={isRequesting || !hours}
                    data-testid="button-submit-invoice"
                  >
                    {isRequesting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Invoice
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => {
                    setShowCreateForm(false);
                    setSelectedApplication(null);
                    setHours("");
                    setDescription("");
                  }}>
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
