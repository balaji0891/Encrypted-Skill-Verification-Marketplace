import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Briefcase, Users, CheckCircle, Plus, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function EmployerDashboard() {
  const jobs = [
    {
      id: "1",
      title: "Senior React Developer",
      status: "active",
      applicants: 5,
      matches: 3,
      postedDate: "2 days ago",
    },
    {
      id: "2",
      title: "Blockchain Smart Contract Developer",
      status: "active",
      applicants: 3,
      matches: 2,
      postedDate: "5 days ago",
    },
  ];

  const topCandidates = [
    {
      id: "1",
      profileId: "Profile 0x1234",
      jobTitle: "Senior React Developer",
      matchScore: 87,
      skillsMatch: 92,
      experienceMatch: 85,
      budgetMatch: 84,
    },
    {
      id: "2",
      profileId: "Profile 0x5678",
      jobTitle: "Blockchain Smart Contract Developer",
      matchScore: 76,
      skillsMatch: 80,
      experienceMatch: 72,
      budgetMatch: 76,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Employer Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage job postings and discover qualified candidates
          </p>
        </div>
        <Link href="/employer/post-job">
          <Button className="gap-2" data-testid="button-post-new-job">
            <Plus className="h-4 w-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Active Jobs"
          value={jobs.length}
          icon={Briefcase}
          description="Currently posted"
          variant="primary"
        />
        <StatCard
          title="Total Matches"
          value="8"
          icon={CheckCircle}
          description="Qualified candidates found"
          variant="secondary"
        />
        <StatCard
          title="Applications"
          value="12"
          icon={Users}
          description="Total received"
          variant="accent"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Active Job Postings</h2>
          <Link href="/employer/jobs">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-view-all-jobs">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="hover-elevate" data-testid={`job-status-card-${job.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <EncryptionBadge />
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <span>Posted {job.postedDate}</span>
                      <span>•</span>
                      <span className="text-green-600 dark:text-green-400 font-medium">Active</span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground">Applicants: </span>
                      <span className="font-semibold">{job.applicants}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Matches: </span>
                      <span className="font-semibold">{job.matches}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" data-testid={`button-view-candidates-${job.id}`}>
                    View Candidates
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Top Candidate Matches</h2>
          <Link href="/employer/matches">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-view-all-candidates">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6">
          {topCandidates.map((candidate) => (
            <Card key={candidate.id} className="hover-elevate" data-testid={`candidate-card-${candidate.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg font-mono">{candidate.profileId}</CardTitle>
                      <EncryptionBadge />
                    </div>
                    <CardDescription>For: {candidate.jobTitle}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-semibold text-green-600 dark:text-green-400">
                      {candidate.matchScore}%
                    </div>
                    <div className="text-xs text-muted-foreground">Match Score</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Skills</div>
                    <div className="text-lg font-semibold">{candidate.skillsMatch}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Experience</div>
                    <div className="text-lg font-semibold">{candidate.experienceMatch}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Budget</div>
                    <div className="text-lg font-semibold">{candidate.budgetMatch}%</div>
                  </div>
                </div>
                <Button className="w-full" data-testid={`button-view-profile-${candidate.id}`}>
                  View Profile
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
