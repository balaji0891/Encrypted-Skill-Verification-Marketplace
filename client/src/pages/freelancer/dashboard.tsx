import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { EncryptionBadge } from "@/components/encryption-badge";
import { MatchScoreDisplay } from "@/components/match-score-display";
import { Briefcase, Target, TrendingUp, Plus, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Profile, MatchWithDetails } from "@shared/schema";

export default function FreelancerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: profile } = useQuery<Profile>({
    queryKey: ["/api/profiles/user", user?.id],
    enabled: !!user?.id,
  });

  const { data: matches = [], isLoading: matchesLoading } = useQuery<MatchWithDetails[]>({
    queryKey: ["/api/matches/profile", profile?.id],
    enabled: !!profile?.id,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const response = await fetch("/api/jobs?activeOnly=true");
      return response.json();
    },
  });

  const calculateMatchesMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/matches/calculate", {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches/profile", profile?.id] });
      toast({
        title: "Matches Calculated",
        description: "Your encrypted profile has been matched with available jobs.",
      });
    },
    onError: () => {
      toast({
        title: "Calculation Failed",
        description: "Failed to calculate matches. Please try again.",
        variant: "destructive",
      });
    },
  });

  const hasProfile = !!profile;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Freelancer Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Manage your profile and discover confidential job opportunities
        </p>
      </div>

      {!hasProfile && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>
              Create your encrypted profile to start matching with job opportunities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/freelancer/profile">
              <Button className="gap-2" data-testid="button-create-profile">
                <Plus className="h-4 w-4" />
                Create Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {hasProfile && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle>Find Matching Jobs</CardTitle>
            <CardDescription>
              Run the encrypted matching algorithm to discover jobs that fit your profile
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="gap-2" 
              onClick={() => calculateMatchesMutation.mutate()}
              disabled={calculateMatchesMutation.isPending}
              data-testid="button-calculate-matches"
            >
              {calculateMatchesMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Calculate Matches
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Active Matches"
          value={matches.length}
          icon={Target}
          description="Jobs matched with your profile"
          variant="primary"
        />
        <StatCard
          title="Profile Status"
          value={profile?.isPublished ? "Published" : "Draft"}
          icon={TrendingUp}
          description={profile?.isPublished ? "Visible to employers" : "Not yet published"}
          variant="secondary"
        />
        <StatCard
          title="Available Jobs"
          value={jobs.length}
          icon={Briefcase}
          description="Active opportunities"
          variant="accent"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Top Matches</h2>
          <Link href="/freelancer/matches">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-view-all-matches">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {matchesLoading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : matches.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No matches yet. Click "Calculate Matches" above to find jobs that fit your profile.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {matches.slice(0, 3).map((match) => (
            <Card key={match.id} className="hover-elevate" data-testid={`match-card-${match.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{match.job.title}</CardTitle>
                      <EncryptionBadge />
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <span>Employer {match.job.user.walletAddress.slice(0, 6)}...{match.job.user.walletAddress.slice(-4)}</span>
                      <span>•</span>
                      <span>Posted {new Date(match.job.createdAt).toLocaleDateString()}</span>
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-semibold text-green-600 dark:text-green-400">
                      {match.matchScore}%
                    </div>
                    <div className="text-xs text-muted-foreground">Match Score</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Skills</div>
                    <div className="text-lg font-semibold">{match.skillsMatch}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Experience</div>
                    <div className="text-lg font-semibold">{match.experienceMatch}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Budget</div>
                    <div className="text-lg font-semibold">{match.budgetMatch}%</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1" data-testid={`button-view-job-${match.id}`}>
                    View Details
                  </Button>
                  <Button variant="outline" data-testid={`button-apply-job-${match.id}`}>
                    Apply
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
