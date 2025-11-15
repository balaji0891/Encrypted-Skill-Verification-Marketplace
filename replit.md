# FHEVM SkillMatch - Confidential Job Matching Platform

## Project Overview
A decentralized application demonstrating Fully Homomorphic Encryption (FHE) concepts for confidential skill verification and job matching. Built as an educational MVP showcasing FHEVM technology.

## Current Status
**Phase 2: Blockchain Integration** - Complete transaction signing for all data operations

### Completed Features
1. **Authentication & User Management**
   - Real MetaMask wallet integration (ethers.js)
   - Cryptographic signature-based authentication
   - Nonce-based one-time signatures (prevents replay attacks)
   - Server-issued nonces with 5-minute expiration
   - Timestamp validation (5-minute window, rejects future timestamps)
   - Wallet event handling (account changes, network switches, disconnection)
   - Dual user types: Freelancers and Employers
   - **Role Switching**: Disconnect/reconnect to change between Freelancer ↔ Employer
   - Persistent wallet sessions with re-authentication on page reload

1.5. **Transaction Signing System** 🔐
   - **Profile Operations**: Create/update require wallet signatures
   - **Job Operations**: Posting requires cryptographic signatures
   - **Security Features**:
     - SHA-256 data hashing for integrity verification
     - Nonce-based one-time transaction signatures
     - Timestamp validation (5-minute window)
     - Recovered address verification (prevents spoofing)
     - User type validation (employers only for jobs)
     - Data tampering detection
   - **User Flow**: Fill form → Sign with MetaMask → Backend verifies → Data saved

2. **Freelancer Features**
   - Profile creation with encrypted credentials
   - Skill listing (JSON-stringified as "encrypted" data)
   - Experience level selection
   - Hourly rate specification
   - Profile publishing and editing
   - **Browse Jobs**: Real-time job listings from database (no mock data)
   - View employer wallet addresses and job details
   - Calculate match compatibility with jobs

3. **Employer Features**
   - Job posting with encrypted requirements and transaction signing
   - Required skills specification
   - Experience level requirements
   - Budget/rate limits
   - Job activation/deactivation
   - Real-time job listing from database (no mock data)
   - View matched freelancer profiles with details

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
  - `GET /api/auth/nonce/:walletAddress`: Generate authentication nonce
  - `POST /api/auth/connect`: Wallet authentication with signature verification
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

## Authentication System

### Security Architecture
The platform uses enterprise-grade wallet-based authentication:

1. **Nonce Generation**:
   - Client requests fresh nonce from `GET /api/auth/nonce/:walletAddress`
   - Server generates cryptographically secure 32-byte random nonce
   - Nonce stored with timestamp in memory Map
   - Auto-expires after 5 minutes

2. **Message Signing**:
   - Client constructs message with wallet, role, nonce, and timestamp
   - User signs message via MetaMask (cryptographic proof of ownership)
   - Message format enforced: "I am connecting as {userType}\nWallet: {address}\nNonce: {nonce}\nTimestamp: {timestamp}"

3. **Signature Verification**:
   - Server validates signature recovers to claimed wallet address
   - Validates message contains wallet, userType, and nonce
   - Requires timestamp in message (rejects if missing)
   - Validates timestamp within 5-minute window
   - Rejects future timestamps (>60 seconds ahead)
   - **Consumes nonce** (one-time use, deleted after authentication)

4. **Session Management**:
   - Successful auth stores wallet and userType in localStorage
   - Page reload triggers re-authentication with fresh nonce and signature
   - Account changes clear session and require new authentication
   - Disconnection clears all stored credentials

### Security Guarantees
- ✅ No wallet spoofing (signature verification)
- ✅ No replay attacks (one-time nonce consumption)
- ✅ No stale signatures (timestamp validation)
- ✅ No time manipulation (future timestamp rejection)
- ✅ No message tampering (signature invalidation)
- ✅ No auto-login bypass (re-authentication required)

## Known Limitations

1. **Simulated Encryption**: Uses JSON.stringify, not actual FHE
2. **In-Memory Storage**: Data lost on server restart (including nonces)
3. **Job Updates Without Signatures**: Activate/deactivate doesn't require signatures yet
4. **No Selective Decryption**: All matched data visible
5. **No Messaging**: No communication between matched parties
6. **No Reputation System**: No ratings or reviews
7. **No Contract Execution**: No blockchain-based payment/milestones
8. **Nonce Storage**: In-memory Map (consider Redis for production scaling)
9. **Manual Match Calculation**: Freelancers must manually trigger matching algorithm

## Next Phase Features

### Phase 2: Blockchain Integration (In Progress)
- [x] Real MetaMask wallet connection
- [x] Cryptographic signature authentication
- [x] Nonce-based one-time authentication
- [x] Transaction signing for profile and job posting operations
- [x] Role switching (Freelancer ↔ Employer)
- [x] Real-time job listings for freelancers
- [ ] Transaction signing for job updates and match actions
- [ ] Smart contract integration preparation
- [ ] Selective decryption UI with wallet consent
- [ ] Payment/settlement foundation

### Phase 3: FHEVM Integration
- [ ] Actual FHEVM integration with Zama library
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
**Status**: Phase 2 - Blockchain Integration (Transaction Signing + Role Switching + Real Job Listings Complete)
