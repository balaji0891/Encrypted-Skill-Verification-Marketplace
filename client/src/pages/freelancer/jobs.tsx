import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Briefcase, Clock, Loader2, CheckCircle2, TrendingUp, Send } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { JobWithUser, ProfileWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTransaction } from "@/hooks/use-transaction";

interface MatchScore {
  matchScore: number;
  skillsMatch: number;
  experienceMatch: number;
  budgetMatch: number;
}

export default function BrowseJobs() {
  const [selectedJob, setSelectedJob] = useState<JobWithUser | null>(null);
  const [matchResults, setMatchResults] = useState<Map<string, MatchScore>>(new Map());
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [proposedRate, setProposedRate] = useState("");
  const [terms, setTerms] = useState("");
  const { user, walletAddress } = useAuth();
  const { toast } = useToast();
  const { requestTransactionSignature, isRequesting } = useTransaction();

  const { data: jobs = [], isLoading } = useQuery<JobWithUser[]>({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs?activeOnly=true");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      return res.json();
    }
  });

  const { data: profile } = useQuery<ProfileWithUser | null>({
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

  const handleApply = async () => {
    if (!selectedJob || !profile || !walletAddress) return;

    const rateNum = parseFloat(proposedRate);
    if (isNaN(rateNum) || rateNum <= 0) {
      toast({
        title: "Invalid Rate",
        description: "Please enter a valid hourly rate",
        variant: "destructive",
      });
      return;
    }

    if (!terms.trim()) {
      toast({
        title: "Missing Terms",
        description: "Please provide your terms and conditions",
        variant: "destructive",
      });
      return;
    }

    const applicationData = {
      jobId: selectedJob.id,
      encryptedProposedRate: JSON.stringify(rateNum),
      encryptedTerms: JSON.stringify(terms),
    };

    try {
      const txData = await requestTransactionSignature(
        "Submit Job Application",
        applicationData,
        `Applying to: ${selectedJob.title}\nProposed Rate: $${rateNum}/hour`
      );

      if (!txData) return;

      await apiRequest("POST", "/api/applications", {
        ...applicationData,
        signature: txData.signature,
        message: txData.message,
        nonce: txData.nonce,
        walletAddress,
        dataHash: txData.dataHash,
      });

      toast({
        title: "Application Submitted",
        description: "Your application has been sent to the employer",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/applications/profile", profile.id] });
      
      setProposedRate("");
      setTerms("");
      setShowApplicationForm(false);
      setSelectedJob(null);
    } catch (error) {
      console.error("Application error:", error);
      toast({
        title: "Application Failed",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    }
  };

  const calculateMatchMutation = useMutation({
    mutationFn: async (job: JobWithUser) => {
      if (!profile) {
        throw new Error("Please create a profile first to calculate matches");
      }

      const profileSkills = JSON.parse(profile.encryptedSkills);
      const profileExp = JSON.parse(profile.encryptedExperienceLevel);
      const profileRate = JSON.parse(profile.encryptedHourlyRate);

      const jobSkills = JSON.parse(job.encryptedRequiredSkills);
      const jobExp = JSON.parse(job.encryptedExperienceRequired);
      const jobBudget = JSON.parse(job.encryptedBudget);

      const skillsIntersection = profileSkills.filter((s: string) => 
        jobSkills.some((js: string) => js.toLowerCase() === s.toLowerCase())
      );
      const skillsMatch = Math.round((skillsIntersection.length / jobSkills.length) * 100);

      const expLevels = ["Junior", "Mid-Level", "Senior", "Expert"];
      const profileExpIndex = expLevels.indexOf(profileExp);
      const jobExpIndex = expLevels.indexOf(jobExp);
      const experienceMatch = profileExpIndex >= jobExpIndex ? 100 : 
        Math.max(0, 100 - (jobExpIndex - profileExpIndex) * 33);

      const budgetDiff = Math.abs(profileRate - jobBudget);
      const budgetMatch = budgetDiff === 0 ? 100 : 
        Math.max(0, 100 - (budgetDiff / jobBudget) * 100);

      const matchScore = Math.round(
        skillsMatch * 0.4 + experienceMatch * 0.3 + budgetMatch * 0.3
      );

      return { matchScore, skillsMatch, experienceMatch, budgetMatch };
    },
    onSuccess: (result, job) => {
      setMatchResults(new Map(matchResults.set(job.id, result)));
      toast({
        title: "Match Calculated",
        description: `${result.matchScore}% compatibility with this job`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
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
            const matchScore = matchResults.get(job.id);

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
                    {matchScore && (
                      <div className="text-right shrink-0">
                        <div className="text-2xl font-semibold text-green-600 dark:text-green-400">
                          {matchScore.matchScore}%
                        </div>
                        <div className="text-xs text-muted-foreground">Match</div>
                      </div>
                    )}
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
                  {matchScore && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-muted rounded">
                        <div className="text-xs text-muted-foreground">Skills</div>
                        <div className="font-semibold">{matchScore.skillsMatch}%</div>
                      </div>
                      <div className="text-center p-2 bg-muted rounded">
                        <div className="text-xs text-muted-foreground">Experience</div>
                        <div className="font-semibold">{matchScore.experienceMatch}%</div>
                      </div>
                      <div className="text-center p-2 bg-muted rounded">
                        <div className="text-xs text-muted-foreground">Budget</div>
                        <div className="font-semibold">{matchScore.budgetMatch}%</div>
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1" 
                      data-testid={`button-view-details-${job.id}`}
                      onClick={() => setSelectedJob(job)}
                    >
                      View Details
                    </Button>
                    <Button 
                      variant="outline" 
                      data-testid={`button-calculate-match-${job.id}`}
                      onClick={() => calculateMatchMutation.mutate(job)}
                      disabled={calculateMatchMutation.isPending}
                    >
                      {calculateMatchMutation.isPending && calculateMatchMutation.variables?.id === job.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : matchScore ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <TrendingUp className="h-4 w-4" />
                      )}
                      <span className="ml-2">
                        {matchScore ? "Recalculate" : "Calculate Match"}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Job Details Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedJob?.title}
              <EncryptionBadge />
            </DialogTitle>
            <DialogDescription>
              Posted by {selectedJob?.user?.walletAddress ? 
                `${selectedJob.user.walletAddress.slice(0, 6)}...${selectedJob.user.walletAddress.slice(-4)}` : 
                "Unknown"} • {selectedJob && formatDistanceToNow(new Date(selectedJob.createdAt), { addSuffix: true })}
            </DialogDescription>
          </DialogHeader>
          
          {selectedJob && (
            <div className="space-y-6 overflow-y-auto flex-1 pr-2">
              <div>
                <h3 className="font-medium mb-2">Description</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-3">Requirements (Encrypted)</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">Required Skills</div>
                      <div className="flex flex-wrap gap-1">
                        {JSON.parse(selectedJob.encryptedRequiredSkills).map((skill: string, idx: number) => (
                          <Badge key={idx} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">Experience Level</div>
                      <Badge variant="secondary">
                        {JSON.parse(selectedJob.encryptedExperienceRequired)}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">Budget (Max Hourly Rate)</div>
                      <Badge variant="secondary">
                        ${JSON.parse(selectedJob.encryptedBudget)}/hour
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {matchResults.get(selectedJob.id) && (
                <div>
                  <h3 className="font-medium mb-3">Your Match Score</h3>
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">Overall Compatibility</span>
                      <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {matchResults.get(selectedJob.id)?.matchScore}%
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-white dark:bg-background rounded">
                        <div className="text-xs text-muted-foreground">Skills</div>
                        <div className="font-semibold">{matchResults.get(selectedJob.id)?.skillsMatch}%</div>
                      </div>
                      <div className="text-center p-2 bg-white dark:bg-background rounded">
                        <div className="text-xs text-muted-foreground">Experience</div>
                        <div className="font-semibold">{matchResults.get(selectedJob.id)?.experienceMatch}%</div>
                      </div>
                      <div className="text-center p-2 bg-white dark:bg-background rounded">
                        <div className="text-xs text-muted-foreground">Budget</div>
                        <div className="font-semibold">{matchResults.get(selectedJob.id)?.budgetMatch}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showApplicationForm && (
                <div className="space-y-4 p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-medium">Apply to this Job</h3>
                    <EncryptionBadge />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="proposed-rate">Your Proposed Hourly Rate (USD) *</Label>
                    <Input
                      id="proposed-rate"
                      type="number"
                      placeholder="e.g., 75"
                      value={proposedRate}
                      onChange={(e) => setProposedRate(e.target.value)}
                      data-testid="input-proposed-rate"
                    />
                    <p className="text-xs text-muted-foreground">
                      This will be encrypted before submission
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="terms">Your Terms & Conditions *</Label>
                    <Textarea
                      id="terms"
                      placeholder="e.g., Available to start immediately. 40 hours/week commitment. Payment upon milestone completion..."
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                      rows={4}
                      data-testid="input-terms"
                    />
                    <p className="text-xs text-muted-foreground">
                      Describe your availability, work terms, and any conditions
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={handleApply}
                      disabled={isRequesting || !proposedRate || !terms}
                      data-testid="button-submit-application"
                    >
                      {isRequesting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Submit Application
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowApplicationForm(false)}
                      data-testid="button-cancel-application"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {!showApplicationForm && (
                  <>
                    <Button 
                      onClick={() => setShowApplicationForm(true)}
                      disabled={!profile}
                      data-testid="button-apply-job"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Apply to Job
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => calculateMatchMutation.mutate(selectedJob)}
                      disabled={calculateMatchMutation.isPending}
                      data-testid="button-calculate-match-dialog"
                    >
                      {calculateMatchMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : matchResults.get(selectedJob.id) ? (
                        "Recalculate Match"
                      ) : (
                        "Calculate Match"
                      )}
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedJob(null)}>
                      Close
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
