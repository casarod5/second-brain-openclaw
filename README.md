# Second Brain - OpenClaw Edition

A beautiful, AI-powered personal knowledge management system built with Next.js, Tailwind CSS, and Turso database.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

- **🎨 Beautiful UI** - Dark theme with glassmorphism, animations, and Grade A aesthetics
- **🧠 Memory System** - Store notes, links, conversations with full-text search
- **✅ Task Management** - Track todos with priorities and status
- **📊 Dashboard** - Stats overview with recent memories and pending tasks
- **☁️ Cloud Database** - Powered by Turso (libSQL) for edge-native performance
- **🚀 Deployed on Vercel** - Serverless, global CDN, automatic HTTPS

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS + Framer Motion
- **Database:** Turso (libSQL/SQLite)
- **Deployment:** Vercel
- **Icons:** Lucide React
- **Language:** TypeScript

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/casarod5/second-brain-openclaw.git
cd second-brain-openclaw
```

### 2. Set Up Turso Database

```bash
# Install Turso CLI
curl -sSfL https://get.turso.tech/install.sh | bash

# Sign up and login
turso auth login

# Create your database
turso db create second-brain --location aws-eu-west-1

# Get connection URL
turso db show second-brain

# Create auth token (never expires)
turso db tokens create second-brain -e never
```

### 3. Configure Environment Variables

Create a `.env.local` file:

```env
TURSO_DATABASE_URL=libsql://your-db-name.turso.io
TURSO_AUTH_TOKEN=your-auth-token
```

### 4. Install and Run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

### 5. Deploy to Vercel

```bash
# Add environment variables
vercel env add TURSO_DATABASE_URL production
vercel env add TURSO_AUTH_TOKEN production

# Deploy
vercel --prod --yes
```

## 📁 Project Structure

```
second-brain/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── memories/      # Memory CRUD
│   │   ├── tasks/         # Task CRUD
│   │   └── stats/        # Dashboard stats
│   └── page.tsx          # Main UI
├── lib/
│   └── turso.ts          # Turso database client
├── public/                # Static assets
└── package.json
```

## 🎯 Design

This project follows the [Design Guide](https://github.com/casarod5/openclaw-workspace/blob/main/DESIGN_GUIDE.md) from OpenClaw:

- **Typography:** Geist Sans/Mono
- **Colors:** Slate/Purple gradient theme
- **Animations:** Framer Motion with spring physics
- **Components:** Glassmorphism with backdrop blur

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Submit a PR

## 📄 License

MIT License - feel free to use this for your own projects!

## 🔗 Related

- [OpenClaw](https://github.com/openclaw/openclaw) - AI orchestration framework
- [Turso Database](https://turso.tech) - Edge-hosted SQLite
- [Vercel](https://vercel.com) - Frontend cloud platform

---

Built with ❤️ by [Eddie Rodriguez](https://github.com/casarod5) using [OpenClaw](https://openclaw.ai)
