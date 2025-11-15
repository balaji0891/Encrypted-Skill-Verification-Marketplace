import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EncryptionBadge } from "@/components/encryption-badge";
import { MatchScoreDisplay } from "@/components/match-score-display";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Eye, Shield, Lock, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/auth-context";
import { useQuery } from "@tanstack/react-query";
import type { Job, MatchWithDetails, Profile } from "@shared/schema";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EmployerMatches() {
  const { user } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs/user", user?.id],
    enabled: !!user?.id,
  });

  const { data: allMatches = [], isLoading: matchesLoading } = useQuery<MatchWithDetails[]>({
    queryKey: ["/api/matches/employer", user?.id],
    enabled: !!user?.id && jobs.length > 0,
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
      new: { label: "New Match", variant: "default" },
      contacted: { label: "Contacted", variant: "secondary" },
      pending: { label: "Pending Response", variant: "outline" },
    };
    const config = variants[status] || variants.new;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const highMatches = allMatches.filter(m => m.matchScore >= 80);

  if (jobsLoading || matchesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold">Candidate Matches</h1>
          <p className="text-muted-foreground mt-2">
            Review candidates matched to your job postings
          </p>
        </div>
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <p>Post a job to start receiving candidate matches</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Candidate Matches</h1>
        <p className="text-muted-foreground mt-2">
          Review candidates matched to your job postings ({allMatches.length} total)
        </p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList data-testid="tabs-candidates">
          <TabsTrigger value="all" data-testid="tab-all-candidates">
            All Candidates ({allMatches.length})
          </TabsTrigger>
          <TabsTrigger value="high" data-testid="tab-high-candidates">
            High Match ({highMatches.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {allMatches.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <p>No matches yet. Matches will appear automatically when freelancers create profiles that match your job requirements.</p>
              </CardContent>
            </Card>
          ) : (
            allMatches.map((match) => (
            <Card key={match.id} data-testid={`candidate-detail-${match.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-xl">Candidate {match.profile?.id.slice(0, 8)}</CardTitle>
                      <EncryptionBadge />
                      <Badge variant="default">New Match</Badge>
                    </div>
                    <CardDescription>Matched for: {match.job?.title}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <MatchScoreDisplay
                  score={match.matchScore}
                  label="Overall Match Score"
                  size="lg"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Skills Match
                    </div>
                    <div className="text-2xl font-semibold">{match.skillsMatch}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium">Experience Match</div>
                    <div className="text-2xl font-semibold">{match.experienceMatch}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium">Budget Match</div>
                    <div className="text-2xl font-semibold">{match.budgetMatch}%</div>
                  </div>
                </div>

                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <Lock className="h-4 w-4 inline mr-1" />
                    Detailed skills and rate information are encrypted. Click "View Profile" to decrypt and view candidate credentials.
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button 
                    className="flex-1 gap-2" 
                    onClick={() => setSelectedProfile(match.profile!)}
                    data-testid={`button-view-candidate-${match.id}`}
                  >
                    <Eye className="h-4 w-4" />
                    View Profile
                  </Button>
                  <Button variant="outline" className="gap-2" data-testid={`button-contact-candidate-${match.id}`}>
                    <MessageCircle className="h-4 w-4" />
                    Contact Candidate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
          )}
        </TabsContent>

        <TabsContent value="high" className="space-y-6">
          {highMatches.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <p>No high match candidates (&gt;80%) yet</p>
              </CardContent>
            </Card>
          ) : (
            highMatches.map((match) => (
              <Card key={match.id} data-testid={`candidate-detail-${match.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-xl">Candidate {match.profile?.id.slice(0, 8)}</CardTitle>
                        <EncryptionBadge />
                        <Badge variant="default">High Match</Badge>
                      </div>
                      <CardDescription>Matched for: {match.job?.title}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <MatchScoreDisplay
                    score={match.matchScore}
                    label="Overall Match Score"
                    size="lg"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground font-medium flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        Skills Match
                      </div>
                      <div className="text-2xl font-semibold">{match.skillsMatch}%</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground font-medium">Experience Match</div>
                      <div className="text-2xl font-semibold">{match.experienceMatch}%</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground font-medium">Budget Match</div>
                      <div className="text-2xl font-semibold">{match.budgetMatch}%</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 gap-2" 
                      onClick={() => setSelectedProfile(match.profile!)}
                      data-testid={`button-view-candidate-${match.id}`}
                    >
                      <Eye className="h-4 w-4" />
                      View Profile
                    </Button>
                    <Button variant="outline" className="gap-2" data-testid={`button-contact-candidate-${match.id}`}>
                      <MessageCircle className="h-4 w-4" />
                      Contact Candidate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedProfile} onOpenChange={() => setSelectedProfile(null)}>
        <DialogContent data-testid="dialog-profile-details">
          <DialogHeader>
            <DialogTitle>Candidate Profile (Decrypted)</DialogTitle>
            <DialogDescription>
              Viewing decrypted profile information
            </DialogDescription>
          </DialogHeader>
          {selectedProfile && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {JSON.parse(selectedProfile.encryptedSkills).map((skill: string) => (
                    <Badge key={skill} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Experience Level</h4>
                <p className="capitalize">{JSON.parse(selectedProfile.encryptedExperienceLevel)}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Hourly Rate</h4>
                <p className="text-2xl font-semibold">${JSON.parse(selectedProfile.encryptedHourlyRate)}/hr</p>
              </div>
              {selectedProfile.bio && (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Bio</h4>
                  <p className="text-sm">{selectedProfile.bio}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
