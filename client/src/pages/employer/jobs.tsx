import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Plus, Clock, Users, Edit, Trash2, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Job } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function EmployerJobs() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs/user", user?.id],
    enabled: !!user?.id,
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await apiRequest("PUT", `/api/jobs/${id}`, { isActive: !isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/user", user?.id] });
      toast({
        title: "Job Updated",
        description: "Job status has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update job. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold">My Jobs</h1>
          <p className="text-muted-foreground mt-2">
            Manage your job postings and track applications
          </p>
        </div>
        <Link href="/employer/post-job">
          <Button className="gap-2" data-testid="button-create-job">
            <Plus className="h-4 w-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {jobs.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <p>No jobs posted yet. Click "Post New Job" to create your first job posting.</p>
            </CardContent>
          </Card>
        ) : (
          jobs.map((job) => (
            <Card key={job.id} className="hover-elevate" data-testid={`employer-job-card-${job.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-xl">{job.title}</CardTitle>
                      <EncryptionBadge />
                      <Badge
                        variant={job.isActive ? "default" : "secondary"}
                        data-testid={`badge-status-${job.id}`}
                      >
                        {job.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      Posted {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleActiveMutation.mutate({ id: job.id, isActive: job.isActive })}
                      disabled={toggleActiveMutation.isPending}
                      data-testid={`button-toggle-job-${job.id}`}
                    >
                      {job.isActive ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.description}
                </p>

                <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Required Skills: </span>
                    <span className="font-medium">
                      {JSON.parse(job.encryptedRequiredSkills).join(", ")}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Experience: </span>
                    <span className="font-medium capitalize">
                      {JSON.parse(job.encryptedExperienceRequired)}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Budget: </span>
                    <span className="font-medium">
                      ${JSON.parse(job.encryptedBudget)}/hr
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link href="/employer/matches">
                    <Button data-testid={`button-view-candidates-${job.id}`}>
                      View Candidates
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
