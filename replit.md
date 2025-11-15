# FHEVM SkillMatch - Confidential Job Matching Platform

## Project Overview
A decentralized application demonstrating Fully Homomorphic Encryption (FHE) concepts for confidential skill verification and job matching. Built as an educational MVP showcasing FHEVM technology.

## Current Status
**MVP Complete** - Core functionality implemented with simulated encryption

### Completed Features
1. **Authentication & User Management**
   - Wallet-based authentication (MetaMask integration)
   - Dual user types: Freelancers and Employers
   - Persistent wallet sessions via localStorage

2. **Freelancer Features**
   - Profile creation with encrypted credentials
   - Skill listing (JSON-stringified as "encrypted" data)
   - Experience level selection
   - Hourly rate specification
   - Profile publishing and editing

3. **Employer Features**
   - Job posting with encrypted requirements
   - Required skills specification
   - Experience level requirements
   - Budget/rate limits
   - Job activation/deactivation

4. **Matching Algorithm**
   - Multi-criteria matching (Skills 40%, Experience 30%, Budget 30%)
   - Threshold-based match creation (≥50% score)
   - Detailed match breakdowns
   - Real-time match calculation

5. **User Interface**
   - Clean, professional design following design_guidelines.md
   - Inter font family
   - Dark mode support
   - Responsive layouts
   - Loading states and error handling
   - Toast notifications for user feedback

## Architecture

### Frontend (`client/`)
- **Framework**: React + TypeScript + Vite
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query v5)
- **UI Components**: shadcn/ui + Tailwind CSS
- **Key Pages**:
  - `/`: Landing page
  - `/freelancer/*`: Freelancer portal (dashboard, profile, jobs, matches)
  - `/employer/*`: Employer portal (dashboard, post-job, jobs, matches)

### Backend (`server/`)
- **Framework**: Express.js
- **Storage**: In-memory (MemStorage class)
- **Database**: PostgreSQL available but using in-memory for MVP speed
- **API Endpoints**:
  - `POST /api/auth/connect`: Wallet authentication
  - GET/POST/PUT `/api/profiles`: Profile management
  - GET/POST/PUT `/api/jobs`: Job management
  - GET `/api/matches/*`: Match retrieval
  - `POST /api/matches/calculate`: Trigger matching algorithm

### Smart Contracts (`contracts/`)
- **SkillMatch.sol**: Reference Solidity template for FHEVM
- Educational template requiring Zama FHEVM library for production
- See `contracts/README.md` for deployment instructions

## Data Model (`shared/schema.ts`)

### Users
- `id`: UUID (primary key)
- `walletAddress`: Ethereum address
- `userType`: "freelancer" | "employer"
- `createdAt`: Timestamp

### Profiles (Freelancers)
- `id`: UUID
- `userId`: Foreign key to Users
- `encryptedSkills`: JSON string of skills array
- `encryptedExperienceLevel`: JSON string of experience level
- `encryptedHourlyRate`: JSON string of hourly rate number
- `bio`: Optional plaintext bio
- `isPublished`: Boolean visibility flag
- `createdAt`, `updatedAt`: Timestamps

### Jobs (Employers)
- `id`: UUID
- `userId`: Foreign key to Users
- `title`: Job title (plaintext)
- `description`: Job description (plaintext)
- `encryptedRequiredSkills`: JSON string of skills array
- `encryptedExperienceRequired`: JSON string of experience level
- `encryptedBudget`: JSON string of max hourly rate
- `isActive`: Boolean status flag
- `createdAt`, `updatedAt`: Timestamps

### Matches
- `id`: UUID
- `profileId`: Foreign key to Profiles
- `jobId`: Foreign key to Jobs
- `matchScore`: Integer (0-100)
- `skillsMatch`: Integer (0-100)
- `experienceMatch`: Integer (0-100)
- `budgetMatch`: Integer (0-100)
- `status`: Match status string
- `createdAt`: Timestamp

## Encryption Strategy

### Current Implementation (MVP)
- **Method**: JSON.stringify() simulation
- **Purpose**: Demonstrate UX flow without actual cryptography
- **Data Format**: `JSON.stringify(plainValue)` stored as encrypted fields
- **Matching**: Server-side parsing and calculation on "decrypted" values

### Production FHEVM
- **Client**: fhevmjs for client-side encryption
- **Contract**: Zama's FHEVM Solidity library
- **Data Types**: euint32, euint8 for encrypted integers
- **Operations**: FHE.add(), FHE.sub(), FHE.select() for encrypted computation
- **See**: contracts/README.md for implementation guide

## User Journeys

### Freelancer Flow
1. Connect wallet → Select "Freelancer" role
2. Create profile → Add skills, experience, rate
3. Save encrypted profile → Profile published
4. View jobs → Browse active job postings
5. Calculate matches → Run matching algorithm
6. Review matches → See compatibility scores with detailed breakdowns

### Employer Flow
1. Connect wallet → Select "Employer" role
2. Post job → Add title, description, requirements
3. Encrypt & publish → Job goes live
4. View candidates → See matched freelancer profiles
5. Review scores → Evaluate compatibility metrics

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (runs both frontend + backend)
npm run dev

# Database operations
npm run db:push         # Sync schema to PostgreSQL
npm run db:push --force # Force sync if conflicts

# The application runs at http://localhost:5000
```

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (auto-configured)
- `SESSION_SECRET`: Session encryption key (auto-configured)
- MetaMask required for wallet functionality

## Design System

See `design_guidelines.md` for complete design specifications.

**Key Principles**:
- Inter font family
- Consistent spacing scale (4px, 6px, 8px, 12px, 16px)
- Professional color scheme with semantic tokens
- WCAG AA accessibility compliance
- Dark mode support throughout

## Testing Strategy

### Manual Testing
1. **Wallet Connection**: Test MetaMask connection flow
2. **Profile Creation**: Create freelancer profile with various skills
3. **Job Posting**: Create employer job with requirements
4. **Matching**: Calculate matches and verify scores
5. **Multi-user**: Test with different wallet addresses

### Future Automated Testing
- End-to-end tests via Playwright
- Unit tests for matching algorithm
- Integration tests for API endpoints

## Known Limitations (MVP)

1. **Simulated Encryption**: Uses JSON.stringify, not actual FHE
2. **In-Memory Storage**: Data lost on server restart
3. **No Authentication Guards**: Trust client-side userType
4. **No Selective Decryption**: All matched data visible
5. **No Messaging**: No communication between matched parties
6. **No Reputation System**: No ratings or reviews
7. **No Contract Execution**: No blockchain-based payment/milestones

## Next Phase Features

### Phase 2 Enhancements
- [ ] Actual FHEVM integration with Zama library
- [ ] Selective decryption capabilities
- [ ] Encrypted messaging between matches
- [ ] Reputation/rating system with encrypted scores
- [ ] Multi-criteria expansion (location, certifications, availability)
- [ ] Milestone-based smart contract payments
- [ ] PostgreSQL persistence migration
- [ ] Production deployment to Sepolia testnet

## Resources

- **Zama Docs**: https://docs.zama.ai/fhevm
- **FHEVM GitHub**: https://github.com/zama-ai/fhevm
- **fhevmjs**: https://github.com/zama-ai/fhevmjs
- **Project README**: See README.md for detailed technical information

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── contexts/    # React contexts (Auth)
│   │   ├── pages/       # Route pages
│   │   └── lib/         # Utilities (queryClient)
├── server/              # Express backend
│   ├── routes.ts        # API route handlers
│   ├── storage.ts       # Storage interface + in-memory impl
│   └── index.ts         # Server entry point
├── shared/              # Shared types
│   └── schema.ts        # Drizzle schemas + types
└── contracts/           # Smart contract templates
    ├── SkillMatch.sol   # FHEVM reference contract
    └── README.md        # Deployment guide
```

## Contributing

This is an educational demonstration project. For production FHEVM implementations, consult Zama's official documentation.

---

**Last Updated**: November 15, 2025
**Status**: MVP Complete - Ready for Demo
