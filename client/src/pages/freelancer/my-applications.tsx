import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Clock, Loader2, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { ApplicationWithDetails } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/auth-context";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";

export default function MyApplications() {
  const { user } = useAuth();
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithDetails | null>(null);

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

  const { data: applications = [], isLoading } = useQuery<ApplicationWithDetails[]>({
    queryKey: ["/api/applications/profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const res = await fetch(`/api/applications/profile/${profile.id}`);
      if (!res.ok) throw new Error("Failed to fetch applications");
      return res.json();
    },
    enabled: !!profile?.id
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "accepted":
        return <Badge className="bg-green-600 hover:bg-green-700">Accepted</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">My Applications</h1>
        <p className="text-muted-foreground mt-2">
          Track your job applications and their status
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Applications Yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              You haven't applied to any jobs yet. Browse available jobs and apply to start working!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {applications.map((application) => {
            const job = application.job;
            const proposedRate = JSON.parse(application.encryptedProposedRate);
            const appliedDate = formatDistanceToNow(new Date(application.createdAt), { addSuffix: true });

            return (
              <Card key={application.id} className="hover-elevate" data-testid={`application-card-${application.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-xl">{job.title}</CardTitle>
                        {getStatusBadge(application.status)}
                      </div>
                      <CardDescription className="flex items-center gap-2 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          Employer: {job.user.walletAddress.slice(0, 6)}...{job.user.walletAddress.slice(-4)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Applied {appliedDate}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-semibold">
                        ${proposedRate}/hr
                      </div>
                      <div className="text-xs text-muted-foreground">Proposed Rate</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {job.description}
                  </p>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setSelectedApplication(application)}
                    data-testid={`button-view-application-${application.id}`}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedApplication?.job.title}</DialogTitle>
            <DialogDescription>
              Application Status: {selectedApplication && getStatusBadge(selectedApplication.status)}
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-2">Job Description</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedApplication.job.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-1">Your Proposed Rate</div>
                  <div className="text-lg font-semibold">
                    ${JSON.parse(selectedApplication.encryptedProposedRate)}/hour
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-1">Applied</div>
                  <div className="text-sm">
                    {formatDistanceToNow(new Date(selectedApplication.createdAt), { addSuffix: true })}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Your Terms & Conditions</h3>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {JSON.parse(selectedApplication.encryptedTerms)}
                  </p>
                </div>
              </div>

              <Button variant="outline" onClick={() => setSelectedApplication(null)}>
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
