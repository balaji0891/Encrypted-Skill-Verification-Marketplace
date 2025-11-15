import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Briefcase, Clock } from "lucide-react";

export default function BrowseJobs() {
  const jobs = [
    {
      id: "1",
      title: "Senior React Developer",
      description: "Looking for an experienced React developer to build a modern web application with TypeScript and Next.js.",
      company: "Employer 0x1234...5678",
      postedDate: "2 days ago",
      matchScore: 87,
      applicants: 5,
    },
    {
      id: "2",
      title: "Blockchain Smart Contract Developer",
      description: "Need a Solidity expert to develop and audit secure smart contracts for a DeFi protocol.",
      company: "Employer 0x5678...9abc",
      postedDate: "5 days ago",
      matchScore: 76,
      applicants: 3,
    },
    {
      id: "3",
      title: "Full Stack TypeScript Developer",
      description: "Full stack developer needed for building a SaaS platform. Must have experience with React, Node.js, and PostgreSQL.",
      company: "Employer 0x9abc...def0",
      postedDate: "1 week ago",
      matchScore: 64,
      applicants: 8,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Browse Jobs</h1>
        <p className="text-muted-foreground mt-2">
          Explore opportunities and view your compatibility scores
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

      <div className="grid gap-6">
        {jobs.map((job) => (
          <Card key={job.id} className="hover-elevate" data-testid={`job-card-${job.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-xl">{job.title}</CardTitle>
                    <EncryptionBadge />
                  </div>
                  <CardDescription className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs">{job.company}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {job.postedDate}
                    </span>
                    <span>•</span>
                    <span>{job.applicants} applicants</span>
                  </CardDescription>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-semibold text-green-600 dark:text-green-400">
                    {job.matchScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">Match</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job.description}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  <Briefcase className="h-3 w-3 mr-1" />
                  Encrypted Requirements
                </Badge>
                <Badge variant="secondary">Budget: Encrypted</Badge>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" data-testid={`button-view-details-${job.id}`}>
                  View Details
                </Button>
                <Button variant="outline" data-testid={`button-apply-${job.id}`}>
                  Apply Now
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
