import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { WalletConnectDialog } from "@/components/wallet-connect-dialog";
import { Shield, Lock, Users, Briefcase, CheckCircle, Wallet, Sparkles, Zap, Star } from "lucide-react";

export default function Landing() {
  const [showWalletDialog, setShowWalletDialog] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-primary via-secondary to-accent rounded-xl">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                SkillMatch
              </h1>
              <Badge variant="secondary" className="text-xs h-5">
                FHEVM Powered
              </Badge>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/20 border border-accent/30 rounded-full">
                <Sparkles className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium">Confidential by Design</span>
              </div>
              <h2 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight">
                Find the perfect{" "}
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                  match
                </span>{" "}
                without revealing everything
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Match with freelancers or opportunities while keeping your credentials fully encrypted on-chain. 
                Only reveal what you want, when you want.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Button
                  size="lg"
                  onClick={() => setShowWalletDialog(true)}
                  className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                  data-testid="button-connect-wallet"
                >
                  <Wallet className="h-5 w-5" />
                  Get Started
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2"
                >
                  <Zap className="h-5 w-5" />
                  Learn More
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <Card className="hover-elevate border-l-4 border-l-primary">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Lock className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-base">Encrypted</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">All data stays private with FHE</p>
                  </CardContent>
                </Card>

                <Card className="hover-elevate border-l-4 border-l-secondary mt-8">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-secondary/10 rounded-lg">
                        <Shield className="h-5 w-5 text-secondary" />
                      </div>
                      <CardTitle className="text-base">Secure</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Smart contract verified</p>
                  </CardContent>
                </Card>

                <Card className="hover-elevate border-l-4 border-l-accent">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-accent/10 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-accent" />
                      </div>
                      <CardTitle className="text-base">Selective</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">You choose what to share</p>
                  </CardContent>
                </Card>

                <Card className="hover-elevate border-l-4 border-l-primary mt-8">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Star className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-base">Smart Match</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">AI-powered compatibility</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          <WalletConnectDialog
            open={showWalletDialog}
            onOpenChange={setShowWalletDialog}
          />

          <div className="space-y-8">
            <div className="text-center space-y-3">
              <Badge variant="outline" className="px-4 py-1">
                How it works
              </Badge>
              <h3 className="text-3xl font-bold">Your journey starts here</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="hover-elevate bg-gradient-to-br from-primary/5 to-transparent border-2">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-primary rounded-xl">
                      <Briefcase className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">For Freelancers</CardTitle>
                      <CardDescription>Build your encrypted profile</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <p className="font-medium">Create your profile</p>
                      <p className="text-sm text-muted-foreground">Add skills, experience, and rates - all encrypted</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-secondary text-white flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <p className="font-medium">Browse opportunities</p>
                      <p className="text-sm text-muted-foreground">See match scores without revealing anything</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <p className="font-medium">Get hired</p>
                      <p className="text-sm text-muted-foreground">Connect with employers and get paid in USDC</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate bg-gradient-to-br from-secondary/5 to-transparent border-2">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-secondary rounded-xl">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">For Employers</CardTitle>
                      <CardDescription>Find perfect candidates</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <p className="font-medium">Post your job</p>
                      <p className="text-sm text-muted-foreground">Requirements and budget stay encrypted</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-secondary text-white flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <p className="font-medium">Get matched</p>
                      <p className="text-sm text-muted-foreground">AI finds qualified candidates automatically</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <p className="font-medium">Hire with confidence</p>
                      <p className="text-sm text-muted-foreground">Review scores and pay securely with USDC</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-2">
            <CardContent className="p-8 text-center space-y-4">
              <h3 className="text-2xl font-bold">Ready to match?</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Join the future of confidential hiring. Connect your wallet and start matching with the perfect 
                freelancers or opportunities today.
              </p>
              <Button
                size="lg"
                onClick={() => setShowWalletDialog(true)}
                className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              >
                <Wallet className="h-5 w-5" />
                Connect Wallet Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Powered by FHEVM on Ethereum Sepolia</p>
            </div>
            <div className="flex gap-4">
              <Badge variant="secondary">Fully Encrypted</Badge>
              <Badge variant="secondary">Web3 Native</Badge>
              <Badge variant="secondary">Privacy First</Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
