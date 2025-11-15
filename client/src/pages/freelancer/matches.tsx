import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EncryptionBadge } from "@/components/encryption-badge";
import { MatchScoreDisplay } from "@/components/match-score-display";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Eye, TrendingUp } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FreelancerMatches() {
  const matches = [
    {
      id: "1",
      jobTitle: "Senior React Developer",
      company: "Employer 0x1234...5678",
      matchScore: 87,
      skillsMatch: 92,
      experienceMatch: 85,
      budgetMatch: 84,
      status: "new",
      postedDate: "2 days ago",
    },
    {
      id: "2",
      jobTitle: "Blockchain Smart Contract Developer",
      company: "Employer 0x5678...9abc",
      matchScore: 76,
      skillsMatch: 80,
      experienceMatch: 72,
      budgetMatch: 76,
      status: "viewed",
      postedDate: "5 days ago",
    },
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
      new: { label: "New Match", variant: "default" },
      viewed: { label: "Viewed", variant: "secondary" },
      pending: { label: "Pending Reveal", variant: "outline" },
    };
    const config = variants[status] || variants.new;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">My Matches</h1>
        <p className="text-muted-foreground mt-2">
          View your compatibility with available opportunities
        </p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList data-testid="tabs-matches">
          <TabsTrigger value="all" data-testid="tab-all-matches">All Matches</TabsTrigger>
          <TabsTrigger value="high" data-testid="tab-high-matches">High Match (&gt;80%)</TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-pending">Pending</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {matches.map((match) => (
            <Card key={match.id} data-testid={`match-detail-${match.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-xl">{match.jobTitle}</CardTitle>
                      <EncryptionBadge />
                      {getStatusBadge(match.status)}
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <span className="font-mono text-xs">{match.company}</span>
                      <span>•</span>
                      <span>{match.postedDate}</span>
                    </CardDescription>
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
                    <div className="text-sm text-muted-foreground font-medium">Skills Match</div>
                    <div className="flex items-center gap-2">
                      <div className="text-2xl font-semibold">{match.skillsMatch}%</div>
                      <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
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
                  <Button className="flex-1 gap-2" data-testid={`button-view-job-${match.id}`}>
                    <Eye className="h-4 w-4" />
                    View Job Details
                  </Button>
                  <Button variant="outline" className="gap-2" data-testid={`button-contact-${match.id}`}>
                    <MessageCircle className="h-4 w-4" />
                    Contact Employer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="high">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <p>No matches above 80% yet. Keep your profile updated!</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <p>No pending matches</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
