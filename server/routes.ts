import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertProfileSchema, insertJobSchema } from "@shared/schema";
import { z } from "zod";

function calculateMatchScore(
  profileSkills: string[],
  profileExp: string,
  profileRate: number,
  jobSkills: string[],
  jobExp: string,
  jobBudget: number
): {
  matchScore: number;
  skillsMatch: number;
  experienceMatch: number;
  budgetMatch: number;
} {
  const skillsIntersection = profileSkills.filter((skill) =>
    jobSkills.some((jSkill) => jSkill.toLowerCase() === skill.toLowerCase())
  );
  const skillsMatch = jobSkills.length > 0
    ? Math.round((skillsIntersection.length / jobSkills.length) * 100)
    : 0;

  const expLevels: Record<string, number> = {
    entry: 1,
    intermediate: 2,
    senior: 3,
    expert: 4,
  };
  const profExpLevel = expLevels[profileExp.toLowerCase()] || 0;
  const jobExpLevel = expLevels[jobExp.toLowerCase()] || 0;
  const experienceMatch = profExpLevel >= jobExpLevel ? 100 : Math.round((profExpLevel / jobExpLevel) * 100);

  const budgetMatch = profileRate <= jobBudget
    ? 100
    : Math.max(0, 100 - Math.round(((profileRate - jobBudget) / jobBudget) * 100));

  const matchScore = Math.round((skillsMatch * 0.4) + (experienceMatch * 0.3) + (budgetMatch * 0.3));

  return { matchScore, skillsMatch, experienceMatch, budgetMatch };
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/connect", async (req, res) => {
    try {
      const { walletAddress, userType } = req.body;
      
      if (!walletAddress || !userType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      let user = await storage.getUserByWallet(walletAddress);
      
      if (!user) {
        user = await storage.createUser({ walletAddress, userType });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to connect wallet" });
    }
  });

  app.get("/api/profiles", async (req, res) => {
    try {
      const profiles = await storage.getAllProfiles();
      res.json(profiles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  app.get("/api/profiles/user/:userId", async (req, res) => {
    try {
      const profile = await storage.getProfileByUserId(req.params.userId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/profiles", async (req, res) => {
    try {
      const data = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(data);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create profile" });
    }
  });

  app.put("/api/profiles/:id", async (req, res) => {
    try {
      const updates = req.body;
      const profile = await storage.updateProfile(req.params.id, updates);
      
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/jobs", async (req, res) => {
    try {
      const activeOnly = req.query.activeOnly === "true";
      const jobs = await storage.getAllJobs(activeOnly);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/user/:userId", async (req, res) => {
    try {
      const jobs = await storage.getJobsByUserId(req.params.userId);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const data = insertJobSchema.parse(req.body);
      const job = await storage.createJob(data);
      res.json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create job" });
    }
  });

  app.put("/api/jobs/:id", async (req, res) => {
    try {
      const updates = req.body;
      const job = await storage.updateJob(req.params.id, updates);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to update job" });
    }
  });

  app.get("/api/matches/profile/:profileId", async (req, res) => {
    try {
      const matches = await storage.getMatchesByProfileId(req.params.profileId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.get("/api/matches/job/:jobId", async (req, res) => {
    try {
      const matches = await storage.getMatchesByJobId(req.params.jobId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.post("/api/matches/calculate", async (req, res) => {
    try {
      const profiles = await storage.getAllProfiles();
      const jobs = await storage.getAllJobs(true);

      for (const profile of profiles) {
        if (!profile.isPublished) continue;

        const profileSkills = JSON.parse(profile.encryptedSkills);
        const profileExp = JSON.parse(profile.encryptedExperienceLevel);
        const profileRate = JSON.parse(profile.encryptedHourlyRate);

        for (const job of jobs) {
          const jobSkills = JSON.parse(job.encryptedRequiredSkills);
          const jobExp = JSON.parse(job.encryptedExperienceRequired);
          const jobBudget = JSON.parse(job.encryptedBudget);

          const scores = calculateMatchScore(
            profileSkills,
            profileExp,
            profileRate,
            jobSkills,
            jobExp,
            jobBudget
          );

          const existingMatches = await storage.getMatchesByProfileId(profile.id);
          const matchExists = existingMatches.some((m) => m.jobId === job.id);

          if (!matchExists && scores.matchScore >= 50) {
            await storage.createMatch({
              profileId: profile.id,
              jobId: job.id,
              matchScore: scores.matchScore,
              skillsMatch: scores.skillsMatch,
              experienceMatch: scores.experienceMatch,
              budgetMatch: scores.budgetMatch,
              status: "new",
            });
          }
        }
      }

      const allMatches = await storage.getAllMatches();
      res.json({ success: true, matchesCreated: allMatches.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate matches" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
