import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EncryptionBadge } from "@/components/encryption-badge";
import { Lock, Save, Plus, X, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTransaction } from "@/hooks/use-transaction";
import { useMetaMask } from "@/hooks/use-metamask";
import type { Profile } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FreelancerProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const metaMask = useMetaMask();
  const { requestTransactionSignature, isRequesting } = useTransaction();
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [bio, setBio] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("intermediate");
  const [hourlyRate, setHourlyRate] = useState("");

  const { data: profile, isLoading: profileLoading } = useQuery<Profile>({
    queryKey: ["/api/profiles/user", user?.id],
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (profile) {
      try {
        setSkills(JSON.parse(profile.encryptedSkills));
        setExperienceLevel(JSON.parse(profile.encryptedExperienceLevel));
        setHourlyRate(JSON.parse(profile.encryptedHourlyRate).toString());
        setBio(profile.bio || "");
      } catch (e) {
        console.error("Error parsing profile data", e);
      }
    }
  }, [profile]);

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error("User not authenticated - please reconnect your wallet");
      }

      if (!metaMask.account) {
        throw new Error("Wallet not connected - please reconnect MetaMask");
      }

      const dataToSign = {
        userId: user.id,
        encryptedSkills: JSON.stringify(skills),
        encryptedExperienceLevel: JSON.stringify(experienceLevel),
        encryptedHourlyRate: JSON.stringify(Number(hourlyRate)),
        bio: bio || null,
        isPublished: true,
      };

      const action = profile ? "Update Profile" : "Create Profile";
      const description = `Skills: ${skills.join(", ")}\nExperience: ${experienceLevel}\nRate: $${hourlyRate}/hr`;

      const txSignature = await requestTransactionSignature(action, dataToSign, description);
      if (!txSignature) {
        throw new Error("Transaction signature cancelled or failed");
      }

      const profileData = {
        ...dataToSign,
        walletAddress: metaMask.account,
        signature: txSignature.signature,
        message: txSignature.message,
        nonce: txSignature.nonce,
        dataHash: txSignature.dataHash,
      };

      if (profile) {
        const response = await apiRequest("PUT", `/api/profiles/${profile.id}`, profileData);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/profiles", profileData);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles/user", user?.id] });
      toast({
        title: "Profile Saved",
        description: "Your encrypted profile has been saved successfully.",
      });
    },
    onError: (error) => {
      console.error("Profile save error:", error);
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (skills.length === 0 || !hourlyRate) {
      toast({
        title: "Validation Error",
        description: "Please add at least one skill and set your hourly rate.",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate();
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">My Profile</h1>
        <p className="text-muted-foreground mt-2">
          Manage your encrypted professional credentials
        </p>
      </div>

      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium mb-1">End-to-End Encryption</p>
              <p className="text-sm text-muted-foreground">
                Your skills, experience level, and hourly rate will be encrypted using FHEVM before being stored on-chain. Only match scores will be visible to employers.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Your public professional details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="bio">Professional Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about your professional background and expertise..."
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              data-testid="input-bio"
            />
            <p className="text-xs text-muted-foreground">
              This information is not encrypted and will be visible to matched employers
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Skills
                <EncryptionBadge />
              </CardTitle>
              <CardDescription>Your technical and professional skills</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add a skill (e.g., React, Python, Design)"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSkill()}
              data-testid="input-new-skill"
            />
            <Button onClick={addSkill} data-testid="button-add-skill">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="gap-1 px-3 py-1"
                data-testid={`skill-badge-${skill.toLowerCase()}`}
              >
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="ml-1 hover:text-destructive"
                  data-testid={`button-remove-skill-${skill.toLowerCase()}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          {skills.length === 0 && (
            <p className="text-sm text-muted-foreground">No skills added yet</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Experience Level
            <EncryptionBadge />
          </CardTitle>
          <CardDescription>Your years of professional experience</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={experienceLevel} onValueChange={setExperienceLevel}>
            <SelectTrigger data-testid="select-experience-level">
              <SelectValue placeholder="Select experience level" />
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
            Hourly Rate
            <EncryptionBadge />
          </CardTitle>
          <CardDescription>Your expected hourly compensation in USD</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <Input
              type="number"
              placeholder="75"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="pl-7"
              data-testid="input-hourly-rate"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            This will be encrypted and only used for matching with job budgets
          </p>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button 
          className="flex-1 gap-2" 
          onClick={handleSave} 
          disabled={saveMutation.isPending || isRequesting}
          data-testid="button-save-profile"
        >
          {(saveMutation.isPending || isRequesting) ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {isRequesting ? "Requesting Signature..." : "Saving..."}
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Sign & Encrypt Profile
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
