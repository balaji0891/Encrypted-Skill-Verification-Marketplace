import {
  type User,
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Job,
  type InsertJob,
  type Match,
  type InsertMatch,
  type ProfileWithUser,
  type JobWithUser,
  type MatchWithDetails,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserType(id: string, userType: "freelancer" | "employer"): Promise<User | undefined>;
  
  getProfile(id: string): Promise<Profile | undefined>;
  getProfileByUserId(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, profile: Partial<InsertProfile>): Promise<Profile | undefined>;
  getAllProfiles(): Promise<ProfileWithUser[]>;
  
  getJob(id: string): Promise<Job | undefined>;
  getJobsByUserId(userId: string): Promise<Job[]>;
  getAllJobs(activeOnly?: boolean): Promise<JobWithUser[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job | undefined>;
  
  getMatchesByProfileId(profileId: string): Promise<MatchWithDetails[]>;
  getMatchesByJobId(jobId: string): Promise<MatchWithDetails[]>;
  getMatchesByUserId(userId: string, isEmployer: boolean): Promise<MatchWithDetails[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  getAllMatches(): Promise<Match[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private profiles: Map<string, Profile>;
  private jobs: Map<string, Job>;
  private matches: Map<string, Match>;

  constructor() {
    this.users = new Map();
    this.profiles = new Map();
    this.jobs = new Map();
    this.matches = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.walletAddress.toLowerCase() === walletAddress.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserType(id: string, userType: "freelancer" | "employer"): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) {
      return undefined;
    }
    const updated: User = {
      ...user,
      userType,
    };
    this.users.set(id, updated);
    return updated;
  }

  async getProfile(id: string): Promise<Profile | undefined> {
    return this.profiles.get(id);
  }

  async getProfileByUserId(userId: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(
      (profile) => profile.userId === userId
    );
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const id = randomUUID();
    const now = new Date();
    const profile: Profile = {
      ...insertProfile,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.profiles.set(id, profile);
    return profile;
  }

  async updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const profile = this.profiles.get(id);
    if (!profile) return undefined;

    const updated: Profile = {
      ...profile,
      ...updates,
      updatedAt: new Date(),
    };
    this.profiles.set(id, updated);
    return updated;
  }

  async getAllProfiles(): Promise<ProfileWithUser[]> {
    const profiles: ProfileWithUser[] = [];
    for (const profile of this.profiles.values()) {
      const user = await this.getUser(profile.userId);
      if (user) {
        profiles.push({ ...profile, user });
      }
    }
    return profiles;
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobsByUserId(userId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(
      (job) => job.userId === userId
    );
  }

  async getAllJobs(activeOnly: boolean = false): Promise<JobWithUser[]> {
    const jobs: JobWithUser[] = [];
    for (const job of this.jobs.values()) {
      if (activeOnly && !job.isActive) continue;
      
      const user = await this.getUser(job.userId);
      if (user) {
        jobs.push({ ...job, user });
      }
    }
    return jobs;
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const now = new Date();
    const job: Job = {
      ...insertJob,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: string, updates: Partial<InsertJob>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const updated: Job = {
      ...job,
      ...updates,
      updatedAt: new Date(),
    };
    this.jobs.set(id, updated);
    return updated;
  }

  async getMatchesByProfileId(profileId: string): Promise<MatchWithDetails[]> {
    const matches: MatchWithDetails[] = [];
    for (const match of this.matches.values()) {
      if (match.profileId === profileId) {
        const profile = await this.getProfile(match.profileId);
        const job = await this.getJob(match.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            matches.push({
              ...match,
              profile: { ...profile, user: profileUser },
              job: { ...job, user: jobUser },
            });
          }
        }
      }
    }
    return matches;
  }

  async getMatchesByJobId(jobId: string): Promise<MatchWithDetails[]> {
    const matches: MatchWithDetails[] = [];
    for (const match of this.matches.values()) {
      if (match.jobId === jobId) {
        const profile = await this.getProfile(match.profileId);
        const job = await this.getJob(match.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            matches.push({
              ...match,
              profile: { ...profile, user: profileUser },
              job: { ...job, user: jobUser },
            });
          }
        }
      }
    }
    return matches;
  }

  async getMatchesByUserId(userId: string, isEmployer: boolean): Promise<MatchWithDetails[]> {
    const matches: MatchWithDetails[] = [];
    
    if (isEmployer) {
      const userJobs = await this.getJobsByUserId(userId);
      const jobIds = new Set(userJobs.map(j => j.id));
      
      for (const match of this.matches.values()) {
        if (jobIds.has(match.jobId)) {
          const profile = await this.getProfile(match.profileId);
          const job = await this.getJob(match.jobId);
          
          if (profile && job) {
            const profileUser = await this.getUser(profile.userId);
            const jobUser = await this.getUser(job.userId);
            
            if (profileUser && jobUser) {
              matches.push({
                ...match,
                profile: { ...profile, user: profileUser },
                job: { ...job, user: jobUser },
              });
            }
          }
        }
      }
    } else {
      const userProfile = await this.getProfileByUserId(userId);
      if (userProfile) {
        return this.getMatchesByProfileId(userProfile.id);
      }
    }
    
    return matches;
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = {
      ...insertMatch,
      id,
      createdAt: new Date(),
    };
    this.matches.set(id, match);
    return match;
  }

  async getAllMatches(): Promise<Match[]> {
    return Array.from(this.matches.values());
  }
}

export const storage = new MemStorage();
