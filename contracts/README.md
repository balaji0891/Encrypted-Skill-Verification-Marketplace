# FHEVM Smart Contracts - Reference Implementation

This directory contains reference smart contract templates for confidential skill matching using Zama's FHEVM technology.

## Important Note

**The contracts in this directory are educational templates.** Actual FHEVM deployment requires:

1. **Zama fhevm Solidity Library**
   ```solidity
   import { FHE, euint32, euint8, externalEuint32 } from "@fhevm/solidity/lib/FHE.sol";
   import { SepoliaZamaFHEVMConfig } from "fhevm/config/ZamaFHEVMConfig.sol";
   ```

2. **Network Configuration**
   - Ethereum Sepolia testnet with FHEVM support
   - Zama Gateway URL and public key
   - Private key with Sepolia testnet ETH

3. **Frontend Integration**
   ```bash
   npm install fhevmjs
   ```

4. **Hardhat Setup**
   ```bash
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
   npm install fhevm fhevm-contracts
   ```

## Production Deployment Steps

### 1. Install FHEVM Dependencies
```bash
npm install fhevm fhevm-contracts fhevmjs
```

### 2. Configure Hardhat

Create `hardhat.config.ts`:
```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};

export default config;
```

### 3. Convert Template to FHEVM

Replace encrypted types in `SkillMatch.sol`:

**Before (Template):**
```solidity
bytes encryptedSkills;
```

**After (FHEVM):**
```solidity
euint32[] encryptedSkills;
```

**Matching Logic Example:**
```solidity
// Calculate match using FHE operations
euint8 skillScore = calculateSkillMatch(
    profile.encryptedSkills,
    job.encryptedRequiredSkills
);

euint8 expMatch = FHE.select(
    FHE.gte(profile.encryptedExperience, job.encryptedRequiredExp),
    FHE.asEuint8(100),
    FHE.asEuint8(50)
);

euint8 budgetMatch = FHE.select(
    FHE.lte(profile.encryptedRate, job.encryptedBudget),
    FHE.asEuint8(100),
    FHE.asEuint8(0)
);

// Grant access permissions
FHE.allow(skillScore, msg.sender);
FHE.allowThis(skillScore);
```

### 4. Frontend Encryption

```typescript
import { createInstance } from 'fhevmjs';

// Initialize fhevmjs
const instance = await createInstance({
  chainId: 11155111, // Sepolia
  publicKey: GATEWAY_PUBLIC_KEY,
  gatewayUrl: 'https://gateway.zama.ai'
});

// Encrypt data before sending to contract
const encryptedSkills = instance.encrypt32(skillsArray);
const encryptedRate = instance.encrypt32(hourlyRate);

// Submit to contract
await contract.createProfile(
  encryptedSkills,
  encryptedExperience,
  encryptedRate,
  inputProof
);
```

## Resources

- **Zama Documentation**: https://docs.zama.ai/fhevm
- **fhevm GitHub**: https://github.com/zama-ai/fhevm
- **fhevmjs**: https://github.com/zama-ai/fhevmjs
- **Hardhat Template**: https://github.com/zama-ai/fhevm-hardhat-template

## Current Implementation

For this MVP, the application uses **in-memory backend storage** with simulated encryption. The frontend demonstrates the UX flow, and the smart contract serves as a reference architecture.

To deploy with actual FHEVM:
1. Follow the setup steps above
2. Convert templates to use FHEVM types
3. Deploy to Sepolia with FHEVM support
4. Update frontend to use fhevmjs for encryption
