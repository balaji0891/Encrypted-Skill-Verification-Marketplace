import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Shield, Lock, Users, Briefcase, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-xl font-semibold">FHEVM SkillMatch</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
              Confidential Skill Matching Platform
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Match with freelancers or opportunities while keeping credentials fully encrypted on-chain using Zama's FHEVM technology
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <Button
              size="lg"
              onClick={() => setLocation("/freelancer")}
              className="gap-2"
              data-testid="button-freelancer-portal"
            >
              <Users className="h-5 w-5" />
              Freelancer Portal
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setLocation("/employer")}
              className="gap-2"
              data-testid="button-employer-portal"
            >
              <Briefcase className="h-5 w-5" />
              Employer Portal
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-16">
            <Card>
              <CardHeader>
                <div className="mb-2 p-3 bg-primary/10 rounded-lg w-fit">
                  <Lock className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Fully Encrypted</CardTitle>
                <CardDescription>
                  All credentials and job requirements are encrypted using FHE technology
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 p-3 bg-primary/10 rounded-lg w-fit">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Private Matching</CardTitle>
                <CardDescription>
                  Matching happens entirely on encrypted data without revealing details
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 p-3 bg-primary/10 rounded-lg w-fit">
                  <CheckCircle className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Selective Reveal</CardTitle>
                <CardDescription>
                  Only share specific credentials with matched parties you approve
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="pt-12 space-y-4">
            <h3 className="text-2xl font-semibold">How It Works</h3>
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">For Freelancers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      1
                    </div>
                    <p className="text-sm text-muted-foreground">Create encrypted profile with skills and rates</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      2
                    </div>
                    <p className="text-sm text-muted-foreground">Browse job listings and view match scores</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      3
                    </div>
                    <p className="text-sm text-muted-foreground">Connect with employers for matched opportunities</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">For Employers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      1
                    </div>
                    <p className="text-sm text-muted-foreground">Post jobs with encrypted requirements and budget</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      2
                    </div>
                    <p className="text-sm text-muted-foreground">System finds qualified candidates automatically</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      3
                    </div>
                    <p className="text-sm text-muted-foreground">Review match scores and connect with top talent</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>Powered by Zama FHEVM • Confidential Smart Contracts on Ethereum Sepolia</p>
        </div>
      </footer>
    </div>
  );
}
