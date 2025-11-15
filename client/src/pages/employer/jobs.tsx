import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Plus, Clock, Users, Edit, Trash2 } from "lucide-react";
import { Link } from "wouter";

export default function EmployerJobs() {
  const jobs = [
    {
      id: "1",
      title: "Senior React Developer",
      description: "Looking for an experienced React developer to build a modern web application.",
      status: "active",
      applicants: 5,
      matches: 3,
      postedDate: "2 days ago",
    },
    {
      id: "2",
      title: "Blockchain Smart Contract Developer",
      description: "Need a Solidity expert to develop and audit secure smart contracts.",
      status: "active",
      applicants: 3,
      matches: 2,
      postedDate: "5 days ago",
    },
    {
      id: "3",
      title: "Full Stack TypeScript Developer",
      description: "Full stack developer needed for building a SaaS platform.",
      status: "draft",
      applicants: 0,
      matches: 0,
      postedDate: "1 week ago",
    },
  ];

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
        {jobs.map((job) => (
          <Card key={job.id} className="hover-elevate" data-testid={`employer-job-card-${job.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-xl">{job.title}</CardTitle>
                    <EncryptionBadge />
                    <Badge
                      variant={job.status === "active" ? "default" : "secondary"}
                      data-testid={`badge-status-${job.id}`}
                    >
                      {job.status === "active" ? "Active" : "Draft"}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    Posted {job.postedDate}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    data-testid={`button-edit-job-${job.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    data-testid={`button-delete-job-${job.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job.description}
              </p>

              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex gap-8">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Applicants</div>
                    <div className="text-2xl font-semibold flex items-center gap-2">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      {job.applicants}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Matches</div>
                    <div className="text-2xl font-semibold">{job.matches}</div>
                  </div>
                </div>
                <Button data-testid={`button-view-applicants-${job.id}`}>
                  View Candidates
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
