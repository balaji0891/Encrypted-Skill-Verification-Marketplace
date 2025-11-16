import {
  type User,
  type InsertUser,
  type Profile,
  type InsertProfile,
  type Job,
  type InsertJob,
  type Match,
  type InsertMatch,
  type Application,
  type InsertApplication,
  type Invoice,
  type InsertInvoice,
  type ProfileWithUser,
  type JobWithUser,
  type MatchWithDetails,
  type ApplicationWithDetails,
  type InvoiceWithDetails,
  users,
  profiles,
  jobs,
  matches,
  applications,
  invoices,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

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
  
  getApplication(id: string): Promise<Application | undefined>;
  getApplicationsByProfileId(profileId: string): Promise<ApplicationWithDetails[]>;
  getApplicationsByJobId(jobId: string): Promise<ApplicationWithDetails[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;
  
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoicesByApplicationId(applicationId: string): Promise<Invoice[]>;
  getInvoicesByProfileId(profileId: string): Promise<InvoiceWithDetails[]>;
  getInvoicesByEmployerId(employerId: string): Promise<InvoiceWithDetails[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoiceStatus(id: string, status: string, transactionHash?: string): Promise<Invoice | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private profiles: Map<string, Profile>;
  private jobs: Map<string, Job>;
  private matches: Map<string, Match>;
  private applications: Map<string, Application>;
  private invoices: Map<string, Invoice>;

  constructor() {
    this.users = new Map();
    this.profiles = new Map();
    this.jobs = new Map();
    this.matches = new Map();
    this.applications = new Map();
    this.invoices = new Map();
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

  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByProfileId(profileId: string): Promise<ApplicationWithDetails[]> {
    const applications: ApplicationWithDetails[] = [];
    for (const application of Array.from(this.applications.values())) {
      if (application.profileId === profileId) {
        const profile = await this.getProfile(application.profileId);
        const job = await this.getJob(application.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            applications.push({
              ...application,
              profile: { ...profile, user: profileUser },
              job: { ...job, user: jobUser },
            });
          }
        }
      }
    }
    return applications;
  }

  async getApplicationsByJobId(jobId: string): Promise<ApplicationWithDetails[]> {
    const applications: ApplicationWithDetails[] = [];
    for (const application of Array.from(this.applications.values())) {
      if (application.jobId === jobId) {
        const profile = await this.getProfile(application.profileId);
        const job = await this.getJob(application.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            applications.push({
              ...application,
              profile: { ...profile, user: profileUser },
              job: { ...job, user: jobUser },
            });
          }
        }
      }
    }
    return applications;
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const now = new Date();
    const application: Application = {
      ...insertApplication,
      id,
      status: insertApplication.status || "pending",
      createdAt: now,
      updatedAt: now,
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;

    const updated: Application = {
      ...application,
      status,
      updatedAt: new Date(),
    };
    this.applications.set(id, updated);
    return updated;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getInvoicesByApplicationId(applicationId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(
      (invoice) => invoice.applicationId === applicationId
    );
  }

  async getInvoicesByProfileId(profileId: string): Promise<InvoiceWithDetails[]> {
    const invoices: InvoiceWithDetails[] = [];
    
    for (const invoice of Array.from(this.invoices.values())) {
      const application = await this.getApplication(invoice.applicationId);
      if (application && application.profileId === profileId) {
        const profile = await this.getProfile(application.profileId);
        const job = await this.getJob(application.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            invoices.push({
              ...invoice,
              application: {
                ...application,
                profile: { ...profile, user: profileUser },
                job: { ...job, user: jobUser },
              },
            });
          }
        }
      }
    }
    return invoices;
  }

  async getInvoicesByEmployerId(employerId: string): Promise<InvoiceWithDetails[]> {
    const invoices: InvoiceWithDetails[] = [];
    const employerJobs = await this.getJobsByUserId(employerId);
    const jobIds = new Set(employerJobs.map(j => j.id));
    
    for (const invoice of Array.from(this.invoices.values())) {
      const application = await this.getApplication(invoice.applicationId);
      if (application && jobIds.has(application.jobId)) {
        const profile = await this.getProfile(application.profileId);
        const job = await this.getJob(application.jobId);
        
        if (profile && job) {
          const profileUser = await this.getUser(profile.userId);
          const jobUser = await this.getUser(job.userId);
          
          if (profileUser && jobUser) {
            invoices.push({
              ...invoice,
              application: {
                ...application,
                profile: { ...profile, user: profileUser },
                job: { ...job, user: jobUser },
              },
            });
          }
        }
      }
    }
    return invoices;
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = {
      ...insertInvoice,
      id,
      status: insertInvoice.status || "pending",
      transactionHash: insertInvoice.transactionHash || null,
      createdAt: new Date(),
      paidAt: null,
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoiceStatus(id: string, status: string, transactionHash?: string): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;

    const updated: Invoice = {
      ...invoice,
      status,
      transactionHash: transactionHash || invoice.transactionHash,
      paidAt: status === "paid" ? new Date() : invoice.paidAt,
    };
    this.invoices.set(id, updated);
    return updated;
  }
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, walletAddress.toLowerCase()))
      .limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values({ ...insertUser, walletAddress: insertUser.walletAddress.toLowerCase() })
      .returning();
    return result[0];
  }

  async updateUserType(id: string, userType: "freelancer" | "employer"): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ userType })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getProfile(id: string): Promise<Profile | undefined> {
    const result = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
    return result[0];
  }

  async getProfileByUserId(userId: string): Promise<Profile | undefined> {
    const result = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
    return result[0];
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const result = await db.insert(profiles).values(insertProfile).returning();
    return result[0];
  }

  async updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const result = await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    return result[0];
  }

  async getAllProfiles(): Promise<ProfileWithUser[]> {
    const result = await db
      .select()
      .from(profiles)
      .leftJoin(users, eq(profiles.userId, users.id));
    
    return result.map((row) => ({
      ...row.profiles,
      user: row.users!,
    }));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
    return result[0];
  }

  async getJobsByUserId(userId: string): Promise<Job[]> {
    return db.select().from(jobs).where(eq(jobs.userId, userId));
  }

  async getAllJobs(activeOnly: boolean = false): Promise<JobWithUser[]> {
    const query = db
      .select()
      .from(jobs)
      .leftJoin(users, eq(jobs.userId, users.id));
    
    const result = activeOnly
      ? await query.where(eq(jobs.isActive, true))
      : await query;

    return result.map((row) => ({
      ...row.jobs,
      user: row.users!,
    }));
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const result = await db.insert(jobs).values(insertJob).returning();
    return result[0];
  }

  async updateJob(id: string, updates: Partial<InsertJob>): Promise<Job | undefined> {
    const result = await db
      .update(jobs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return result[0];
  }

  async getMatchesByProfileId(profileId: string): Promise<MatchWithDetails[]> {
    const result = await db
      .select()
      .from(matches)
      .where(eq(matches.profileId, profileId))
      .leftJoin(profiles, eq(matches.profileId, profiles.id))
      .leftJoin(jobs, eq(matches.jobId, jobs.id));

    const withUsers = await Promise.all(
      result.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.matches,
          profile: { ...row.profiles!, user: profileUser! },
          job: { ...row.jobs!, user: jobUser! },
        };
      })
    );

    return withUsers;
  }

  async getMatchesByJobId(jobId: string): Promise<MatchWithDetails[]> {
    const result = await db
      .select()
      .from(matches)
      .where(eq(matches.jobId, jobId))
      .leftJoin(profiles, eq(matches.profileId, profiles.id))
      .leftJoin(jobs, eq(matches.jobId, jobs.id));

    const withUsers = await Promise.all(
      result.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.matches,
          profile: { ...row.profiles!, user: profileUser! },
          job: { ...row.jobs!, user: jobUser! },
        };
      })
    );

    return withUsers;
  }

  async getMatchesByUserId(userId: string, isEmployer: boolean): Promise<MatchWithDetails[]> {
    if (isEmployer) {
      const userJobs = await this.getJobsByUserId(userId);
      const jobIds = userJobs.map((j) => j.id);

      if (jobIds.length === 0) return [];

      const result = await db
        .select()
        .from(matches)
        .leftJoin(profiles, eq(matches.profileId, profiles.id))
        .leftJoin(jobs, eq(matches.jobId, jobs.id))
        .where(eq(matches.jobId, jobIds[0]));

      const withUsers = await Promise.all(
        result.map(async (row) => {
          const profileUser = await this.getUser(row.profiles!.userId);
          const jobUser = await this.getUser(row.jobs!.userId);
          return {
            ...row.matches,
            profile: { ...row.profiles!, user: profileUser! },
            job: { ...row.jobs!, user: jobUser! },
          };
        })
      );

      return withUsers;
    } else {
      const userProfile = await this.getProfileByUserId(userId);
      if (userProfile) {
        return this.getMatchesByProfileId(userProfile.id);
      }
    }

    return [];
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const result = await db.insert(matches).values(insertMatch).returning();
    return result[0];
  }

  async getAllMatches(): Promise<Match[]> {
    return db.select().from(matches);
  }

  async getApplication(id: string): Promise<Application | undefined> {
    const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
    return result[0];
  }

  async getApplicationsByProfileId(profileId: string): Promise<ApplicationWithDetails[]> {
    const result = await db
      .select()
      .from(applications)
      .where(eq(applications.profileId, profileId))
      .leftJoin(profiles, eq(applications.profileId, profiles.id))
      .leftJoin(jobs, eq(applications.jobId, jobs.id));

    const withUsers = await Promise.all(
      result.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.applications,
          profile: { ...row.profiles!, user: profileUser! },
          job: { ...row.jobs!, user: jobUser! },
        };
      })
    );

    return withUsers;
  }

  async getApplicationsByJobId(jobId: string): Promise<ApplicationWithDetails[]> {
    const result = await db
      .select()
      .from(applications)
      .where(eq(applications.jobId, jobId))
      .leftJoin(profiles, eq(applications.profileId, profiles.id))
      .leftJoin(jobs, eq(applications.jobId, jobs.id));

    const withUsers = await Promise.all(
      result.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.applications,
          profile: { ...row.profiles!, user: profileUser! },
          job: { ...row.jobs!, user: jobUser! },
        };
      })
    );

    return withUsers;
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const result = await db.insert(applications).values(insertApplication).returning();
    return result[0];
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const result = await db
      .update(applications)
      .set({ status, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();
    return result[0];
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
    return result[0];
  }

  async getInvoicesByApplicationId(applicationId: string): Promise<Invoice[]> {
    return db.select().from(invoices).where(eq(invoices.applicationId, applicationId));
  }

  async getInvoicesByProfileId(profileId: string): Promise<InvoiceWithDetails[]> {
    const result = await db
      .select()
      .from(invoices)
      .leftJoin(applications, eq(invoices.applicationId, applications.id))
      .where(eq(applications.profileId, profileId))
      .leftJoin(profiles, eq(applications.profileId, profiles.id))
      .leftJoin(jobs, eq(applications.jobId, jobs.id));

    const withUsers = await Promise.all(
      result.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.invoices,
          application: {
            ...row.applications!,
            profile: { ...row.profiles!, user: profileUser! },
            job: { ...row.jobs!, user: jobUser! },
          },
        };
      })
    );

    return withUsers;
  }

  async getInvoicesByEmployerId(employerId: string): Promise<InvoiceWithDetails[]> {
    const employerJobs = await this.getJobsByUserId(employerId);
    const jobIds = employerJobs.map((j) => j.id);

    if (jobIds.length === 0) return [];

    const result = await db
      .select()
      .from(invoices)
      .leftJoin(applications, eq(invoices.applicationId, applications.id))
      .leftJoin(profiles, eq(applications.profileId, profiles.id))
      .leftJoin(jobs, eq(applications.jobId, jobs.id));

    const filtered = result.filter((row) => jobIds.includes(row.jobs!.id));

    const withUsers = await Promise.all(
      filtered.map(async (row) => {
        const profileUser = await this.getUser(row.profiles!.userId);
        const jobUser = await this.getUser(row.jobs!.userId);
        return {
          ...row.invoices,
          application: {
            ...row.applications!,
            profile: { ...row.profiles!, user: profileUser! },
            job: { ...row.jobs!, user: jobUser! },
          },
        };
      })
    );

    return withUsers;
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const result = await db.insert(invoices).values(insertInvoice).returning();
    return result[0];
  }

  async updateInvoiceStatus(
    id: string,
    status: string,
    transactionHash?: string
  ): Promise<Invoice | undefined> {
    const updates: any = { status };
    if (transactionHash) updates.transactionHash = transactionHash;
    if (status === "paid") updates.paidAt = new Date();

    const result = await db
      .update(invoices)
      .set(updates)
      .where(eq(invoices.id, id))
      .returning();
    return result[0];
  }
}

export const storage = new DbStorage();
