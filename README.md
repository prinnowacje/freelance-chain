# FreelanceChain

A decentralized freelance platform built with Next.js 14, Cloudflare, and Drizzle ORM.

**Status:** Project Scaffolding (Task 1 Complete)

## Tech Stack

- **Framework:** Next.js 14 with App Router
- **Hosting:** Cloudflare Pages + D1 Database
- **ORM:** Drizzle ORM
- **Authentication:** NextAuth + SIWE (MetaMask)
- **Styling:** Tailwind CSS + Radix UI
- **Testing:** Vitest
- **Blockchain:** ethers.js

## Project Structure

```
freelance-chain/
├── src/
│   ├── app/           # Next.js App Router
│   ├── components/    # React components
│   ├── lib/          # Utilities
│   ├── hooks/        # Custom React hooks
│   └── types/        # TypeScript types
├── public/           # Static assets
├── drizzle/          # Database migrations
├── wrangler.toml     # Cloudflare configuration
├── package.json      # Dependencies
├── tsconfig.json     # TypeScript config
├── tailwind.config.ts # Tailwind configuration
└── next.config.mjs   # Next.js configuration
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Environment Variables
Create `.env.local`:
```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=[generate with: openssl rand -base64 32]
DATABASE_URL=file:./data.db
```

### 3. Database Setup
```bash
npm run db:generate  # Generate database migrations
npm run db:migrate   # Apply migrations locally
npm run db:studio    # Open Drizzle Studio
```

### 4. Development
```bash
npm run dev          # Start dev server on http://localhost:3000
```

### 5. Build & Deploy
```bash
npm run build        # Build for production
npm run pages:build  # Build for Cloudflare Pages
npm run pages:deploy # Deploy to Cloudflare
```

## Key Files

- **package.json:** Dependencies and build scripts
- **tsconfig.json:** TypeScript compiler options with Cloudflare workers types
- **next.config.mjs:** Next.js config with edge runtime and Cloudflare setup
- **tailwind.config.ts:** Tailwind CSS theming (primary/secondary/accent colors)
- **wrangler.toml:** Cloudflare Pages and D1 database configuration
- **.gitignore:** Standard Next.js + Cloudflare exclusions

## Next Steps

1. ✅ **Task 1: Project Scaffolding** (DONE)
2. ⏳ **Task 2:** Vitest Configuration
3. ⏳ **Task 3:** UI Utilities (cn helper)
4. ⏳ **Task 4:** Button Component
5. ⏳ **Task 5:** Input Component
6. ⏳ **Task 6:** Card Component
7. ⏳ **Task 7:** Drizzle Schema
8. ⏳ **Task 8:** D1 Database Client
9. ⏳ **Task 9:** NextAuth Configuration
10. ⏳ **Task 10:** Providers Wrapper
11. ⏳ **Task 11:** Root Layout and Global Styles
12. ⏳ **Task 12:** Landing Page
13. ⏳ **Task 13:** ConnectWallet Component
14. ⏳ **Task 14:** Login Page
15. ⏳ **Task 15:** Register Page
16. ⏳ **Task 16:** Dashboard Layout
17. ⏳ **Task 17:** Dashboard Home Page
18. ⏳ **Task 18:** Final Verification and Deploy

## Notes

- All config files are set up for Cloudflare Pages with Node.js compat flag
- Database uses SQLite (D1) - migrations in `drizzle/` folder
- Authentication uses SIWE for Web3 login with MetaMask
- UI components built with Radix UI primitives and Tailwind CSS
