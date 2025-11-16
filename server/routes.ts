import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertProfileSchema, insertJobSchema } from "@shared/schema";
import { z } from "zod";
import { verifyMessage } from "ethers";
import { randomBytes, createHash } from "crypto";

const authNonces = new Map<string, { nonce: string; timestamp: number }>();

function hashData(data: any): string {
  const dataString = JSON.stringify(data, Object.keys(data).sort());
  return createHash('sha256').update(dataString).digest('hex');
}

function generateNonce(walletAddress: string): string {
  const nonce = randomBytes(32).toString("hex");
  authNonces.set(walletAddress.toLowerCase(), {
    nonce,
    timestamp: Date.now(),
  });
  
  setTimeout(() => {
    authNonces.delete(walletAddress.toLowerCase());
  }, 5 * 60 * 1000);
  
  return nonce;
}

function validateAndConsumeNonce(walletAddress: string, nonce: string): boolean {
  const stored = authNonces.get(walletAddress.toLowerCase());
  
  if (!stored) {
    return false;
  }
  
  if (stored.nonce !== nonce) {
    return false;
  }
  
  const fiveMinutes = 5 * 60 * 1000;
  if (Date.now() - stored.timestamp > fiveMinutes) {
    authNonces.delete(walletAddress.toLowerCase());
    return false;
  }
  
  authNonces.delete(walletAddress.toLowerCase());
  return true;
}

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
  app.get("/api/auth/nonce/:walletAddress", async (req, res) => {
    try {
      const walletAddress = req.params.walletAddress;
      
      if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        return res.status(400).json({ error: "Invalid wallet address" });
      }

      const nonce = generateNonce(walletAddress);
      res.json({ nonce });
    } catch (error) {
      console.error("Nonce generation error:", error);
      res.status(500).json({ error: "Failed to generate nonce" });
    }
  });

  app.post("/api/auth/connect", async (req, res) => {
    try {
      const { walletAddress, userType, signature, message, nonce } = req.body;
      
      if (!walletAddress || !userType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      if (!signature || !message || !nonce) {
        return res.status(400).json({ 
          error: "Signature, message, and nonce are required for authentication" 
        });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ 
          error: "Invalid or expired nonce. Please request a new one." 
        });
      }

      try {
        const recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ 
            error: "Invalid signature: wallet address mismatch" 
          });
        }

        if (!message.includes(walletAddress) || !message.includes(userType) || !message.includes(nonce)) {
          return res.status(401).json({ 
            error: "Invalid message content" 
          });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ 
            error: "Invalid message format: timestamp required" 
          });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        const fiveMinutes = 5 * 60 * 1000;
        
        if (now - timestamp > fiveMinutes) {
          return res.status(401).json({ 
            error: "Signature expired. Please sign again." 
          });
        }

        if (timestamp > now + 60000) {
          return res.status(401).json({ 
            error: "Invalid timestamp: cannot be in the future" 
          });
        }
      } catch (error) {
        console.error("Signature verification error:", error);
        return res.status(401).json({ 
          error: "Invalid signature" 
        });
      }

      let user = await storage.getUserByWallet(walletAddress);
      
      if (!user) {
        console.log(`DEBUG: Creating user with walletAddress=${walletAddress}, userType=${userType}`);
        user = await storage.createUser({ walletAddress, userType });
        console.log(`Created new user: ${user.id}, type: ${user.userType}`);
      } else if (user.userType !== userType) {
        console.log(`Updating user ${user.id} from ${user.userType} to ${userType}`);
        user = await storage.updateUserType(user.id, userType);
        console.log(`User updated: ${user?.id}, new type: ${user?.userType}`);
      } else {
        console.log(`User ${user.id} already has correct type: ${user.userType}`);
      }

      res.json(user);
    } catch (error) {
      console.error("Auth error:", error);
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
      const { signature, message, nonce, walletAddress, dataHash, ...profileData } = req.body;

      if (!signature || !message || !nonce || !walletAddress || !dataHash) {
        return res.status(400).json({ 
          error: "Signature, message, nonce, walletAddress, and dataHash are required" 
        });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ 
          error: "Invalid or expired nonce" 
        });
      }

      const computedHash = hashData(profileData);
      if (computedHash !== dataHash) {
        return res.status(401).json({ 
          error: "Data integrity check failed - data was modified after signing" 
        });
      }

      try {
        const recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ 
            error: "Invalid signature" 
          });
        }

        if (!message.includes(dataHash)) {
          return res.status(401).json({ 
            error: "Signature does not match data" 
          });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ 
            error: "Invalid signature format" 
          });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        
        if (now - timestamp > 5 * 60 * 1000) {
          return res.status(401).json({ 
            error: "Signature expired" 
          });
        }
      } catch (error) {
        return res.status(401).json({ 
          error: "Invalid signature" 
        });
      }

      const user = await storage.getUserByWallet(walletAddress);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      if (user.id !== profileData.userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const data = insertProfileSchema.parse(profileData);
      const profile = await storage.createProfile(data);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Profile creation error:", error);
      res.status(500).json({ error: "Failed to create profile" });
    }
  });

  app.put("/api/profiles/:id", async (req, res) => {
    try {
      const { signature, message, nonce, walletAddress, dataHash, ...updates } = req.body;

      if (!signature || !message || !nonce || !walletAddress || !dataHash) {
        return res.status(400).json({ 
          error: "Signature, message, nonce, walletAddress, and dataHash are required" 
        });
      }

      const existingProfile = await storage.getProfile(req.params.id);
      if (!existingProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ 
          error: "Invalid or expired nonce" 
        });
      }

      const computedHash = hashData(updates);
      if (computedHash !== dataHash) {
        return res.status(401).json({ 
          error: "Data integrity check failed - data was modified after signing" 
        });
      }

      try {
        const recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ 
            error: "Invalid signature" 
          });
        }

        if (!message.includes(dataHash)) {
          return res.status(401).json({ 
            error: "Signature does not match data" 
          });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ 
            error: "Invalid signature format" 
          });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        
        if (now - timestamp > 5 * 60 * 1000) {
          return res.status(401).json({ 
            error: "Signature expired" 
          });
        }
      } catch (error) {
        return res.status(401).json({ 
          error: "Invalid signature" 
        });
      }

      const user = await storage.getUserByWallet(walletAddress);
      if (!user || user.id !== existingProfile.userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const profile = await storage.updateProfile(req.params.id, updates);
      res.json(profile);
    } catch (error) {
      console.error("Profile update error:", error);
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
      const { signature, message, nonce, walletAddress, dataHash, ...jobData } = req.body;

      if (!signature || !message || !nonce || !walletAddress || !dataHash) {
        return res.status(400).json({ 
          error: "Signature, message, nonce, walletAddress, and dataHash are required" 
        });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ 
          error: "Invalid or expired nonce" 
        });
      }

      const computedHash = hashData(jobData);
      if (computedHash !== dataHash) {
        return res.status(401).json({ 
          error: "Data integrity check failed - data was modified after signing" 
        });
      }

      let recoveredAddress: string;
      try {
        recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ 
            error: "Signature does not match provided wallet address" 
          });
        }

        if (!message.includes(dataHash)) {
          return res.status(401).json({ 
            error: "Signature does not match data" 
          });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ 
            error: "Invalid signature format - missing timestamp" 
          });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        
        if (now - timestamp > 5 * 60 * 1000) {
          return res.status(401).json({ 
            error: "Signature expired" 
          });
        }
      } catch (error) {
        console.error("Signature verification error:", error);
        return res.status(401).json({ 
          error: "Invalid signature" 
        });
      }

      const user = await storage.getUserByWallet(recoveredAddress);
      if (!user) {
        return res.status(401).json({ error: "Wallet not registered" });
      }

      if (user.userType !== "employer") {
        return res.status(403).json({ error: "Only employers can post jobs" });
      }

      if (user.id !== jobData.userId) {
        return res.status(403).json({ 
          error: "User ID mismatch - cannot create jobs for other users" 
        });
      }

      const data = insertJobSchema.parse(jobData);
      const job = await storage.createJob(data);
      res.json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Job creation error:", error);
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

  app.get("/api/matches/employer/:userId", async (req, res) => {
    try {
      const matches = await storage.getMatchesByUserId(req.params.userId, true);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch employer matches" });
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

  app.post("/api/applications", async (req, res) => {
    try {
      const { signature, message, nonce, walletAddress, dataHash, ...applicationData } = req.body;

      if (!signature || !message || !nonce || !walletAddress || !dataHash) {
        return res.status(400).json({ 
          error: "Signature, message, nonce, walletAddress, and dataHash are required" 
        });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ error: "Invalid or expired nonce" });
      }

      const computedHash = hashData(applicationData);
      if (computedHash !== dataHash) {
        return res.status(401).json({ error: "Data integrity check failed" });
      }

      let recoveredAddress: string;
      try {
        recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ error: "Signature does not match wallet address" });
        }

        if (!message.includes(dataHash)) {
          return res.status(401).json({ error: "Signature does not match data" });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ error: "Invalid signature format - missing timestamp" });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        
        if (now - timestamp > 5 * 60 * 1000) {
          return res.status(401).json({ error: "Signature expired" });
        }
      } catch (error) {
        console.error("Signature verification error:", error);
        return res.status(401).json({ error: "Invalid signature" });
      }

      const user = await storage.getUserByWallet(recoveredAddress);
      if (!user) {
        return res.status(401).json({ error: "Wallet not registered" });
      }

      if (user.userType !== "freelancer") {
        return res.status(403).json({ error: "Only freelancers can apply to jobs" });
      }

      const profile = await storage.getProfileByUserId(user.id);
      if (!profile) {
        return res.status(400).json({ error: "Profile required to apply" });
      }

      const existingApplications = await storage.getApplicationsByProfileId(profile.id);
      const alreadyApplied = existingApplications.some(app => app.jobId === applicationData.jobId);
      
      if (alreadyApplied) {
        return res.status(400).json({ error: "You have already applied to this job" });
      }

      const application = await storage.createApplication({
        profileId: profile.id,
        jobId: applicationData.jobId,
        encryptedProposedRate: applicationData.encryptedProposedRate,
        encryptedTerms: applicationData.encryptedTerms,
      });

      res.json(application);
    } catch (error) {
      console.error("Application error:", error);
      res.status(500).json({ error: "Failed to create application" });
    }
  });

  app.get("/api/applications/profile/:profileId", async (req, res) => {
    try {
      const applications = await storage.getApplicationsByProfileId(req.params.profileId);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/applications/job/:jobId", async (req, res) => {
    try {
      const applications = await storage.getApplicationsByJobId(req.params.jobId);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.put("/api/applications/:id/accept", async (req, res) => {
    try {
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }

      const updated = await storage.updateApplicationStatus(req.params.id, "accepted");
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to accept application" });
    }
  });

  app.put("/api/applications/:id/reject", async (req, res) => {
    try {
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }

      const updated = await storage.updateApplicationStatus(req.params.id, "rejected");
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject application" });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const { signature, message, nonce, walletAddress, dataHash, ...invoiceData } = req.body;

      if (!signature || !message || !nonce || !walletAddress || !dataHash) {
        return res.status(400).json({ 
          error: "Signature, message, nonce, walletAddress, and dataHash are required" 
        });
      }

      if (!validateAndConsumeNonce(walletAddress, nonce)) {
        return res.status(401).json({ error: "Invalid or expired nonce" });
      }

      const computedHash = hashData(invoiceData);
      if (computedHash !== dataHash) {
        return res.status(401).json({ error: "Data integrity check failed" });
      }

      let recoveredAddress: string;
      try {
        recoveredAddress = verifyMessage(message, signature);
        
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return res.status(401).json({ error: "Signature does not match wallet address" });
        }

        if (!message.includes(dataHash)) {
          return res.status(401).json({ error: "Signature does not match data" });
        }

        const timestampMatch = message.match(/Timestamp: (\d+)/);
        if (!timestampMatch) {
          return res.status(401).json({ error: "Invalid signature format - missing timestamp" });
        }

        const timestamp = parseInt(timestampMatch[1]);
        const now = Date.now();
        
        if (now - timestamp > 5 * 60 * 1000) {
          return res.status(401).json({ error: "Signature expired" });
        }
      } catch (error) {
        console.error("Signature verification error:", error);
        return res.status(401).json({ error: "Invalid signature" });
      }

      const user = await storage.getUserByWallet(recoveredAddress);
      if (!user) {
        return res.status(401).json({ error: "Wallet not registered" });
      }

      if (user.userType !== "freelancer") {
        return res.status(403).json({ error: "Only freelancers can create invoices" });
      }

      const application = await storage.getApplication(invoiceData.applicationId);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }

      if (application.status !== "accepted") {
        return res.status(400).json({ error: "Can only create invoices for accepted applications" });
      }

      const profile = await storage.getProfileByUserId(user.id);
      if (!profile || profile.id !== application.profileId) {
        return res.status(403).json({ error: "Not authorized to create invoice for this application" });
      }

      const invoice = await storage.createInvoice({
        applicationId: invoiceData.applicationId,
        hours: invoiceData.hours,
        description: invoiceData.description,
        amount: invoiceData.amount,
      });

      res.json(invoice);
    } catch (error) {
      console.error("Invoice creation error:", error);
      res.status(500).json({ error: "Failed to create invoice" });
    }
  });

  app.get("/api/invoices/profile/:profileId", async (req, res) => {
    try {
      const invoices = await storage.getInvoicesByProfileId(req.params.profileId);
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.get("/api/invoices/employer/:employerId", async (req, res) => {
    try {
      const invoices = await storage.getInvoicesByEmployerId(req.params.employerId);
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.post("/api/invoices/:id/pay", async (req, res) => {
    try {
      const { transactionHash } = req.body;

      if (!transactionHash) {
        return res.status(400).json({ error: "Transaction hash is required" });
      }

      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }

      if (invoice.status === "paid") {
        return res.status(400).json({ error: "Invoice already paid" });
      }

      const updated = await storage.updateInvoiceStatus(req.params.id, "paid", transactionHash);
      res.json(updated);
    } catch (error) {
      console.error("Payment error:", error);
      res.status(500).json({ error: "Failed to process payment" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
