# Design Guidelines: Zama FHEVM Confidential Skill Matching Platform

## Design Approach

**Hybrid Reference-Based**: Drawing from Linear (professional dashboards), Coinbase (trustworthy crypto UI), and Notion (dual-mode interfaces) to create a clean, functional platform that balances technical sophistication with accessibility.

**Core Principle**: Convey security and professionalism through restraint, clarity, and purposeful information hierarchy. The encryption technology is complex—the interface should be intuitive.

---

## Typography System

**Primary Font**: Inter (Google Fonts)
- Headings: 600 weight
- Body: 400 weight  
- Emphasis: 500 weight

**Type Scale**:
- Page titles: text-3xl (30px)
- Section headers: text-xl (20px)
- Card/component titles: text-lg (18px)
- Body text: text-base (16px)
- Metadata/labels: text-sm (14px)
- Micro-copy: text-xs (12px)

**Line Height**: Use relaxed/loose for readability (leading-relaxed, leading-loose)

---

## Layout System

**Spacing Primitives**: Tailwind units of **4, 6, 8, 12, 16** (p-4, m-6, gap-8, py-12, px-16)

**Container Strategy**:
- Main app wrapper: max-w-7xl mx-auto px-6
- Dashboard content: Full width with internal padding
- Forms/detail views: max-w-3xl mx-auto
- Modal dialogs: max-w-2xl

**Grid Patterns**:
- Job/profile listings: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Dashboard stats: grid grid-cols-2 md:grid-cols-4 gap-4
- Match results: Single column with card-based layout

---

## Component Library

### Navigation
**Top Bar** (sticky):
- Logo/brand (left)
- Mode switcher: "Freelancer" / "Employer" toggle (center-left)
- Wallet connection button with address (right)
- User avatar/menu (far right)
- Height: h-16 with border-b

### Wallet Connection
**Connected State**:
- Show truncated address (0x1234...5678) in pill format
- Network indicator badge (Sepolia)
- Disconnect option in dropdown

**Disconnected State**:
- Prominent "Connect Wallet" button
- Support MetaMask + WalletConnect connectors

### Dashboard Layout
**Two-Panel Structure**:
- Left sidebar (w-64): Navigation links, quick actions, stats summary
- Main content area: Dynamic based on selected view
- Responsive: Sidebar collapses to hamburger on mobile

### Profile/Job Cards
**Structure**:
- Encrypted badge indicator (top-right corner)
- Title/headline (text-lg font-semibold)
- Key metadata chips (skills, budget range as encrypted indicators)
- Match score visualization (progress bar or percentage badge)
- Action button (View Details / Request Match)
- Padding: p-6, Border: border rounded-lg

### Forms (Credential/Job Input)
**Layout**:
- Labeled sections with clear hierarchy
- Input groups with helper text explaining encryption
- Encryption status indicator per field
- Multi-step wizard for complex forms (Skills → Experience → Rate → Review)
- "Encrypt & Submit" primary action button

### Match Results Display
**Card Format**:
- Match percentage/score (prominent, text-2xl)
- Compatibility breakdown (visual bars showing skill alignment)
- Encrypted data preview (blurred/redacted style)
- "Request Reveal" and "Contact" action buttons
- Status badges (New Match, Pending, Revealed)

### Status Indicators
**Encryption Status**:
- Lock icon + "Encrypted" badge for secured data
- Shield icon for verified credentials
- Eye-off icon for hidden/private fields

**Match Status**:
- Green dot: Active match
- Yellow dot: Pending reveal
- Gray dot: No match yet

### Data Tables (Optional Admin View)
- Sortable columns
- Row hover states
- Inline actions (View, Edit, Delete)
- Pagination controls

---

## Visual Patterns

### Depth & Elevation
- Cards: shadow-sm on default, shadow-md on hover
- Modals: shadow-xl
- Floating actions: shadow-lg

### Borders & Radius
- Standard radius: rounded-lg (8px)
- Pills/badges: rounded-full
- Border width: border (1px) for subtle division

### Iconography
**Library**: Heroicons (outline style)
- Use sparingly and purposefully
- Common icons: Lock (encryption), Shield (verified), Eye/Eye-off (reveal), Search, Filter, Plus, Check, X
- Size: w-5 h-5 for inline, w-6 h-6 for buttons

---

## Specific Layouts

### Freelancer Dashboard
1. **Overview Section**: Match count, profile completeness, active applications (grid-cols-3)
2. **Job Listings Grid**: 3-column grid of encrypted job cards
3. **My Matches**: List view with match scores

### Employer Dashboard  
1. **Overview Section**: Active jobs, total applications, matches found
2. **My Job Posts**: Grid of posted positions with applicant counts
3. **Candidate Matches**: List view with candidate cards showing compatibility

### Profile/Job Creation Flow
- Clean, centered form layout (max-w-2xl)
- Progressive disclosure for advanced options
- Real-time encryption status feedback
- Clear "Save Draft" vs "Encrypt & Publish" actions

### Match Detail View
- Split layout: Left = match summary/score, Right = encrypted details with reveal options
- Action bar at bottom: Contact, Request Full Reveal, Pass

---

## Interaction Patterns

**Primary Actions**: Full-width buttons on mobile, inline on desktop
**Secondary Actions**: Ghost/outline style buttons
**Destructive Actions**: Always require confirmation modal

**Loading States**: Skeleton loaders for data-heavy components, spinner for quick actions

**Empty States**: Helpful illustrations + clear CTA (e.g., "No matches yet. Create your profile to get started")

**Feedback**: Toast notifications (top-right) for success/error messages

---

## Accessibility

- All interactive elements have focus states (ring-2 ring-offset-2)
- Maintain WCAG AA contrast ratios throughout
- Semantic HTML for all form elements
- ARIA labels for icon-only buttons
- Keyboard navigation support for all critical flows

---

## Images

**No hero images** - This is a functional application dashboard, not a marketing site.

**Potential Imagery**:
- Empty state illustrations (simple line art showing encrypted data concepts)
- Profile avatars (default geometric patterns if no user image)
- Optional: Small decorative elements in onboarding flow only

All imagery should be minimal and purposeful—the focus is on data and functionality.