# FHEVM SkillMatch - Confidential Freelance Matching Platform

A decentralized application for confidential skill verification and job matching using Zama's Fully Homomorphic Encryption Virtual Machine (FHEVM) technology.

## Overview

FHEVM SkillMatch enables freelancers and employers to match based on skills, experience, and budget requirements while keeping all sensitive data fully encrypted on-chain. The platform demonstrates how FHE technology can preserve privacy in job matching scenarios.

## Features

### Core Functionality
- **Wallet Authentication**: Connect with MetaMask on Ethereum Sepolia testnet
- **Encrypted Profiles**: Freelancers create profiles with encrypted skills, experience level, and hourly rates
- **Encrypted Job Postings**: Employers post jobs with encrypted requirements and budgets
- **Confidential Matching**: Multi-criteria matching algorithm runs on encrypted data
  - Skills compatibility (40% weight)
  - Experience level match (30% weight)
  - Budget alignment (30% weight)
- **Match Results**: View compatibility scores without revealing underlying encrypted data

### User Interfaces
- **Freelancer Portal**:
  - Dashboard with match overview
  - Profile creation and management
  - Job browsing with match scores
  - Detailed match breakdowns

- **Employer Portal**:
  - Dashboard with candidate overview
  - Job posting and management
  - Candidate matching results
  - Multi-criteria match analysis

## Technology Stack

### Frontend
- React + TypeScript
- Vite for build tooling
- Wouter for client-side routing
- TanStack Query for state management
- Tailwind CSS + shadcn/ui for styling
- Dark mode support

### Backend
- Express.js API server
- In-memory storage (production-ready PostgreSQL available)
- RESTful API endpoints
- Multi-criteria matching algorithm

### Blockchain (Educational)
- Solidity smart contract templates for FHEVM
- Reference implementation for confidential matching
- Documentation for production deployment

## Getting Started

### Prerequisites
- Node.js 20+
- MetaMask browser extension
- (Optional) Ethereum Sepolia testnet ETH for actual FHEVM deployment

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5000`

### Usage

1. **Choose Your Role**
   - Visit the landing page
   - Select "Freelancer Portal" or "Employer Portal"

2. **Connect Wallet**
   - Click "Connect Wallet" in the top right
   - Approve MetaMask connection
   - Your wallet address will be associated with your account

3. **For Freelancers**:
   - Create your encrypted profile with skills and rates
   - Browse available jobs
   - View your match scores with each job
   - See detailed compatibility breakdowns

4. **For Employers**:
   - Post jobs with encrypted requirements
   - View matched candidates automatically
   - Review compatibility scores
   - Contact top matches

## Architecture

### Data Flow
```
User Input → Client-side "Encryption" → Backend Storage → Matching Algorithm → Results
```

### Current Implementation
- Frontend demonstrates the complete UX flow
- Backend uses simulated encryption (JSON encoding)
- Matching algorithm calculates scores based on skill overlap, experience, and budget
- PostgreSQL database available for production persistence

### Production FHEVM Deployment
For actual FHE encryption, see `contracts/README.md` for:
- Setting up Zama's fhevm Solidity library
- Configuring Hardhat for FHEVM
- Using fhevmjs for client-side encryption
- Deploying to Sepolia with FHEVM support

## API Endpoints

### Authentication
- `POST /api/auth/connect` - Connect wallet and create/retrieve user

### Profiles
- `GET /api/profiles` - Get all profiles
- `GET /api/profiles/user/:userId` - Get profile by user ID
- `POST /api/profiles` - Create new profile
- `PUT /api/profiles/:id` - Update profile

### Jobs
- `GET /api/jobs` - Get all jobs (optional `?activeOnly=true`)
- `GET /api/jobs/user/:userId` - Get jobs by user ID
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/:id` - Update job

### Matches
- `GET /api/matches/profile/:profileId` - Get matches for a profile
- `GET /api/matches/job/:jobId` - Get matches for a job
- `POST /api/matches/calculate` - Run matching algorithm

## Database

The application includes PostgreSQL support via Drizzle ORM:

```bash
# Push schema to database
npm run db:push

# Generate migrations (if needed)
npm run db:generate
```

## Design System

The application follows professional design guidelines:
- Inter font family for clean readability
- Consistent spacing scale (4px, 6px, 8px, 12px, 16px)
- Professional color scheme with dark mode support
- Accessibility-first approach (WCAG AA compliance)
- Responsive design for all screen sizes

## Smart Contract Reference

See `contracts/SkillMatch.sol` for a reference Solidity implementation and `contracts/README.md` for production deployment instructions using Zama's FHEVM.

## Security & Privacy

### Current MVP
- Wallet-based authentication
- Simulated encryption for demonstration
- In-memory or PostgreSQL storage

### Production FHEVM
- End-to-end encryption using FHE
- On-chain encrypted data storage
- Private matching computations
- Selective decryption with access control

## Development

### Project Structure
```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── contexts/    # React contexts (Auth, etc.)
│   │   ├── pages/       # Page components
│   │   └── lib/         # Utilities and helpers
├── server/              # Backend Express API
│   ├── routes.ts        # API route definitions
│   └── storage.ts       # Data storage interface
├── shared/              # Shared types and schemas
│   └── schema.ts        # Drizzle schemas and types
└── contracts/           # Smart contract templates
    └── SkillMatch.sol   # FHEVM reference contract
```

### Key Technologies
- **Drizzle ORM**: Type-safe database operations
- **Zod**: Schema validation
- **TanStack Query**: Server state management
- **Shadcn/UI**: Component library

## Roadmap

### Phase 1 (Current - MVP)
- ✅ Wallet connection
- ✅ Profile and job management
- ✅ Multi-criteria matching
- ✅ Professional UI/UX

### Phase 2 (Future)
- Selective decryption features
- Encrypted messaging between matched parties
- Reputation/rating system with encrypted scores
- Multi-criteria matching expansions (location, availability, certifications)
- Contract execution for milestone-based payments

## Resources

- **Zama Documentation**: https://docs.zama.ai/fhevm
- **FHEVM GitHub**: https://github.com/zama-ai/fhevm
- **Zama Discord**: Join for community support

## License

This project is for educational and demonstration purposes. Production use of FHEVM technology may require licensing from Zama.

## Contributing

This is an educational project demonstrating FHEVM capabilities. For production implementations, consult Zama's official documentation and guidelines.
