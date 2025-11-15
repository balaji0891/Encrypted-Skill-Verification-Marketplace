import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Briefcase, Clock, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { JobWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function BrowseJobs() {
  const { data: jobs = [], isLoading } = useQuery<JobWithUser[]>({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs?activeOnly=true");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      return res.json();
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
        <h1 className="text-3xl font-semibold">Browse Jobs</h1>
        <p className="text-muted-foreground mt-2">
          Explore active job opportunities from employers
        </p>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            className="pl-10"
            data-testid="input-search-jobs"
          />
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-filter">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Active Jobs</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              There are no active job postings at the moment. Check back soon for new opportunities!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {jobs.map((job) => {
            const employerWallet = job.user?.walletAddress || "Unknown";
            const shortWallet = `${employerWallet.slice(0, 6)}...${employerWallet.slice(-4)}`;
            const postedDate = formatDistanceToNow(new Date(job.createdAt), { addSuffix: true });

            return (
              <Card key={job.id} className="hover-elevate" data-testid={`job-card-${job.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-xl">{job.title}</CardTitle>
                        <EncryptionBadge />
                      </div>
                      <CardDescription className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs">Employer {shortWallet}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {postedDate}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {job.description}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary">
                      <Briefcase className="h-3 w-3 mr-1" />
                      Encrypted Requirements
                    </Badge>
                    <Badge variant="secondary">Skills: Encrypted</Badge>
                    <Badge variant="secondary">Budget: Encrypted</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1" data-testid={`button-view-details-${job.id}`}>
                      View Details
                    </Button>
                    <Button variant="outline" data-testid={`button-calculate-match-${job.id}`}>
                      Calculate Match
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
