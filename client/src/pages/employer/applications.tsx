import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Clock, Loader2, Check, X, User } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { ApplicationWithDetails, JobWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function EmployerApplications() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithDetails | null>(null);

  const { data: jobs = [] } = useQuery<JobWithUser[]>({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      return res.json();
    }
  });

  const myJobIds = jobs.filter(j => j.userId === user?.id).map(j => j.id);

  const { data: allApplications = [], isLoading } = useQuery<ApplicationWithDetails[]>({
    queryKey: ["/api/applications/jobs", myJobIds],
    queryFn: async () => {
      const apps = await Promise.all(
        myJobIds.map(async (jobId) => {
          const res = await fetch(`/api/applications/job/${jobId}`);
          if (!res.ok) return [];
          return res.json();
        })
      );
      return apps.flat();
    },
    enabled: myJobIds.length > 0
  });

  const acceptMutation = useMutation({
    mutationFn: async (applicationId: string) => {
      return await apiRequest("PUT", `/api/applications/${applicationId}/accept`, {});
    },
    onSuccess: () => {
      toast({
        title: "Application Accepted",
        description: "The freelancer has been notified",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications/jobs"] });
      setSelectedApplication(null);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (applicationId: string) => {
      return await apiRequest("PUT", `/api/applications/${applicationId}/reject`, {});
    },
    onSuccess: () => {
      toast({
        title: "Application Rejected",
        description: "The freelancer has been notified",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications/jobs"] });
      setSelectedApplication(null);
    }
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
        return <Badge variant="secondary">Pending Review</Badge>;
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
        <h1 className="text-3xl font-semibold">Job Applications</h1>
        <p className="text-muted-foreground mt-2">
          Review and manage applications to your job postings
        </p>
      </div>

      {allApplications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Applications Yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              You haven't received any applications yet. Post jobs to attract freelancers!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {jobs.filter(j => j.userId === user?.id).map(job => {
            const jobApps = allApplications.filter(app => app.jobId === job.id);
            if (jobApps.length === 0) return null;

            return (
              <div key={job.id} className="space-y-3">
                <h2 className="text-xl font-semibold">{job.title}</h2>
                <div className="grid gap-4">
                  {jobApps.map((application) => {
                    const proposedRate = JSON.parse(application.encryptedProposedRate);
                    const appliedDate = formatDistanceToNow(new Date(application.createdAt), { addSuffix: true });

                    return (
                      <Card key={application.id} className="hover-elevate" data-testid={`application-card-${application.id}`}>
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <User className="h-4 w-4" />
                                <CardTitle className="text-lg">
                                  {application.profile.user.walletAddress.slice(0, 6)}...{application.profile.user.walletAddress.slice(-4)}
                                </CardTitle>
                                {getStatusBadge(application.status)}
                              </div>
                              <CardDescription className="flex items-center gap-2 flex-wrap">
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
                        <CardContent className="space-y-3">
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              className="flex-1"
                              onClick={() => setSelectedApplication(application)}
                              data-testid={`button-view-app-${application.id}`}
                            >
                              View Details
                            </Button>
                            {application.status === "pending" && (
                              <>
                                <Button 
                                  onClick={() => acceptMutation.mutate(application.id)}
                                  disabled={acceptMutation.isPending || rejectMutation.isPending}
                                  data-testid={`button-accept-${application.id}`}
                                >
                                  <Check className="h-4 w-4 mr-2" />
                                  Accept
                                </Button>
                                <Button 
                                  variant="destructive"
                                  onClick={() => rejectMutation.mutate(application.id)}
                                  disabled={acceptMutation.isPending || rejectMutation.isPending}
                                  data-testid={`button-reject-${application.id}`}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Application from {selectedApplication?.profile.user.walletAddress.slice(0, 8)}...</DialogTitle>
            <DialogDescription>
              For: {selectedApplication?.job.title}
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-1">Proposed Rate</div>
                  <div className="text-lg font-semibold">
                    ${JSON.parse(selectedApplication.encryptedProposedRate)}/hour
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-1">Status</div>
                  {getStatusBadge(selectedApplication.status)}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Freelancer's Terms & Conditions</h3>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {JSON.parse(selectedApplication.encryptedTerms)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {selectedApplication.status === "pending" && (
                  <>
                    <Button 
                      onClick={() => acceptMutation.mutate(selectedApplication.id)}
                      disabled={acceptMutation.isPending || rejectMutation.isPending}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Accept Application
                    </Button>
                    <Button 
                      variant="destructive"
                      onClick={() => rejectMutation.mutate(selectedApplication.id)}
                      disabled={acceptMutation.isPending || rejectMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                <Button variant="outline" onClick={() => setSelectedApplication(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
