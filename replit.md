# FHEVM SkillMatch - Confidential Job Matching Platform

## Overview
FHEVM SkillMatch is a decentralized application (dApp) designed to demonstrate Fully Homomorphic Encryption (FHE) for confidential skill verification and job matching. The platform aims to provide an educational MVP showcasing FHEVM technology, allowing users to connect their MetaMask wallets, create profiles (as freelancers) or post jobs (as employers), and confidentially match based on skills, experience, and budget. It integrates a payment system using USDC on the Sepolia testnet and features a robust, signature-based authentication system to ensure secure interactions. The long-term vision is to incorporate full FHEVM integration for true encrypted computation on sensitive user data.

## User Preferences
- I prefer simple language and clear explanations.
- I appreciate an iterative development approach with frequent, small updates.
- Please ask before implementing major changes or architectural shifts.
- Provide detailed explanations for complex technical decisions.
- I do not want any changes made to the `contracts/` directory.
- Data now persists across server restarts using PostgreSQL database.

## System Architecture

### UI/UX Decisions
The frontend is built with React + TypeScript using `shadcn/ui` and Tailwind CSS for a clean, professional, and responsive design. It adheres to `design_guidelines.md` principles, featuring the Inter font family, consistent spacing, a professional color scheme with semantic tokens, WCAG AA accessibility compliance, and dark mode support.

### Technical Implementations
- **Frontend**: React, TypeScript, Vite, Wouter (routing), TanStack Query (state management), shadcn/ui, Tailwind CSS.
- **Backend**: Express.js with PostgreSQL database using Drizzle ORM for persistent data storage.
- **Smart Contracts**: `SkillMatch.sol` serves as a reference Solidity template for FHEVM concepts, intended to integrate with Zama's FHEVM library for production.
- **Authentication**: Wallet-based authentication using MetaMask, ethers.js, nonce-based one-time signatures with 5-minute expiration, and timestamp validation to prevent replay attacks and spoofing.
- **Encryption Strategy (MVP)**: Currently simulates encryption using `JSON.stringify()` for sensitive fields, allowing server-side parsing and matching. Future plans include `fhevmjs` for client-side encryption and Zama's FHEVM Solidity library for on-chain encrypted computation.
- **Matching Algorithm**: Multi-criteria matching based on Skills (40%), Experience (30%), and Budget (30%), with a threshold of ≥50% for match creation.

### Feature Specifications
- **User Management**: Dual user types (Freelancer/Employer), MetaMask wallet integration, cryptographic signature-based authentication, persistent sessions, and role switching.
- **Transaction Signing**: Critical operations (profile creation, job posting, applications, invoices) require wallet signatures, ensuring data integrity and user authorization via SHA-256 hashing, nonce validation, and timestamp checks.
- **Freelancer Features**: Profile creation with "encrypted" credentials, skill listing, experience and rate specification, job browsing, application submission, invoice generation, and tracking.
- **Employer Features**: Job posting with "encrypted" requirements, application review, ability to accept/reject applications, and USDC payment processing for invoices.
- **Payment System**: Integration with Sepolia testnet USDC (6 decimal precision) for invoice payments via MetaMask, with transaction recording.

### System Design Choices
- The project separates frontend (`client/`), backend (`server/`), shared types (`shared/`), and smart contracts (`contracts/`) into distinct directories.
- The backend API provides endpoints for authentication, profile, job, application, invoice, and match management.
- Data models are defined in `shared/schema.ts` for users, profiles, jobs, matches, applications, and invoices.
- Development uses `npm run dev` to run both frontend and backend concurrently.

## External Dependencies
- **MetaMask**: For wallet connection, transaction signing, and USDC payments.
- **ethers.js**: JavaScript library for interacting with the Ethereum blockchain and MetaMask.
- **USDC (Sepolia Testnet)**: For simulating cryptocurrency payments within the application.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **shadcn/ui**: UI component library based on Tailwind CSS.
- **React**: Frontend JavaScript library.
- **TypeScript**: Superset of JavaScript for type safety.
- **Vite**: Frontend build tool.
- **Wouter**: Small routing library for React.
- **TanStack Query (React Query v5)**: For data fetching, caching, and state management.
- **Express.js**: Backend web application framework for Node.js.
- **PostgreSQL**: Persistent database for all application data (users, profiles, jobs, applications, invoices).
- **Drizzle ORM**: Type-safe ORM for database queries and migrations.
- **Zama FHEVM library**: (Future integration for true FHE capabilities).
- **fhevmjs**: (Future integration for client-side FHE encryption).