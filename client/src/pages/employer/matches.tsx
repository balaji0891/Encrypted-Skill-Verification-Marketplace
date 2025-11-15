import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EncryptionBadge } from "@/components/encryption-badge";
import { MatchScoreDisplay } from "@/components/match-score-display";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Eye, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function EmployerMatches() {
  const candidates = [
    {
      id: "1",
      profileId: "Profile 0x1234...5678",
      jobTitle: "Senior React Developer",
      matchScore: 87,
      skillsMatch: 92,
      experienceMatch: 85,
      budgetMatch: 84,
      status: "new",
    },
    {
      id: "2",
      profileId: "Profile 0x5678...9abc",
      jobTitle: "Blockchain Smart Contract Developer",
      matchScore: 76,
      skillsMatch: 80,
      experienceMatch: 72,
      budgetMatch: 76,
      status: "contacted",
    },
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
      new: { label: "New Match", variant: "default" },
      contacted: { label: "Contacted", variant: "secondary" },
      pending: { label: "Pending Response", variant: "outline" },
    };
    const config = variants[status] || variants.new;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Candidate Matches</h1>
        <p className="text-muted-foreground mt-2">
          Review candidates matched to your job postings
        </p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList data-testid="tabs-candidates">
          <TabsTrigger value="all" data-testid="tab-all-candidates">All Candidates</TabsTrigger>
          <TabsTrigger value="high" data-testid="tab-high-candidates">High Match (&gt;80%)</TabsTrigger>
          <TabsTrigger value="contacted" data-testid="tab-contacted">Contacted</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {candidates.map((candidate) => (
            <Card key={candidate.id} data-testid={`candidate-detail-${candidate.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-xl font-mono">{candidate.profileId}</CardTitle>
                      <EncryptionBadge />
                      {getStatusBadge(candidate.status)}
                    </div>
                    <CardDescription>Matched for: {candidate.jobTitle}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <MatchScoreDisplay
                  score={candidate.matchScore}
                  label="Overall Match Score"
                  size="lg"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Skills Match
                    </div>
                    <div className="text-2xl font-semibold">{candidate.skillsMatch}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium">Experience Match</div>
                    <div className="text-2xl font-semibold">{candidate.experienceMatch}%</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground font-medium">Budget Match</div>
                    <div className="text-2xl font-semibold">{candidate.budgetMatch}%</div>
                  </div>
                </div>

                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <Lock className="h-4 w-4 inline mr-1" />
                    Detailed skills and rate information are encrypted. Request reveal to view candidate credentials.
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 gap-2" data-testid={`button-view-candidate-${candidate.id}`}>
                    <Eye className="h-4 w-4" />
                    View Profile
                  </Button>
                  <Button variant="outline" className="gap-2" data-testid={`button-contact-candidate-${candidate.id}`}>
                    <MessageCircle className="h-4 w-4" />
                    Contact Candidate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="high">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <p>Showing candidates with match score above 80%</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacted">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <p>No contacted candidates yet</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
