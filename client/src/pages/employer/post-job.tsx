import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Lock, Save, Plus, X, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useTransaction } from "@/hooks/use-transaction";
import { useMetaMask } from "@/hooks/use-metamask";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PostJob() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const metaMask = useMetaMask();
  const { requestTransactionSignature, isRequesting } = useTransaction();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [experienceRequired, setExperienceRequired] = useState("intermediate");
  const [maxBudget, setMaxBudget] = useState("");

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const createJobMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error("User not authenticated - please reconnect your wallet");
      }

      if (!metaMask.account) {
        throw new Error("Wallet not connected - please reconnect MetaMask");
      }

      const dataToSign = {
        userId: user.id,
        title,
        description,
        encryptedRequiredSkills: JSON.stringify(skills),
        encryptedExperienceRequired: JSON.stringify(experienceRequired),
        encryptedBudget: JSON.stringify(Number(maxBudget)),
        isActive: true,
      };

      const action = "Post Job";
      const jobDescription = `Title: ${title}\nSkills: ${skills.join(", ")}\nExperience: ${experienceRequired}\nBudget: $${maxBudget}/hr`;

      const txSignature = await requestTransactionSignature(action, dataToSign, jobDescription);
      if (!txSignature) {
        throw new Error("Transaction signature cancelled or failed");
      }

      const jobData = {
        ...dataToSign,
        walletAddress: metaMask.account,
        signature: txSignature.signature,
        message: txSignature.message,
        nonce: txSignature.nonce,
        dataHash: txSignature.dataHash,
      };

      const response = await apiRequest("POST", "/api/jobs", jobData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/user", user?.id] });
      toast({
        title: "Job Posted",
        description: "Your encrypted job posting has been published successfully.",
      });
      setLocation("/employer/jobs");
    },
    onError: (error) => {
      console.error("Job post error:", error);
      toast({
        title: "Post Failed",
        description: error instanceof Error ? error.message : "Failed to post job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (!title || !description || skills.length === 0 || !maxBudget) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createJobMutation.mutate();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Post a Job</h1>
        <p className="text-muted-foreground mt-2">
          Create a job posting with encrypted requirements
        </p>
      </div>

      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium mb-1">Confidential Job Requirements</p>
              <p className="text-sm text-muted-foreground">
                Required skills, budget, and experience requirements will be encrypted using FHEVM. The system will privately match candidates without revealing these details.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
          <CardDescription>Public information about the position</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Senior React Developer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-job-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the role, responsibilities, and what you're looking for..."
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              data-testid="input-job-description"
            />
            <p className="text-xs text-muted-foreground">
              This description is public and will be visible to all freelancers
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Required Skills
                <EncryptionBadge />
              </CardTitle>
              <CardDescription>Technical skills needed for this role</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add a required skill"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSkill()}
              data-testid="input-new-required-skill"
            />
            <Button onClick={addSkill} data-testid="button-add-required-skill">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="gap-1 px-3 py-1"
                data-testid={`required-skill-badge-${skill.toLowerCase()}`}
              >
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="ml-1 hover:text-destructive"
                  data-testid={`button-remove-required-skill-${skill.toLowerCase()}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Experience Required
            <EncryptionBadge />
          </CardTitle>
          <CardDescription>Minimum experience level needed</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={experienceRequired} onValueChange={setExperienceRequired}>
            <SelectTrigger data-testid="select-required-experience">
              <SelectValue placeholder="Select required experience level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
              <SelectItem value="intermediate">Intermediate (3-5 years)</SelectItem>
              <SelectItem value="senior">Senior (6-10 years)</SelectItem>
              <SelectItem value="expert">Expert (10+ years)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Budget Range
            <EncryptionBadge />
          </CardTitle>
          <CardDescription>Maximum hourly rate in USD</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget">Maximum Hourly Rate</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="budget"
                type="number"
                placeholder="100"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="pl-7"
                data-testid="input-max-hourly-rate"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              This will be encrypted and used to match with freelancer rates
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button 
          className="flex-1 gap-2" 
          onClick={handlePublish}
          disabled={createJobMutation.isPending || isRequesting}
          data-testid="button-publish-job"
        >
          {(createJobMutation.isPending || isRequesting) ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {isRequesting ? "Requesting Signature..." : "Publishing..."}
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Sign & Publish Job
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
