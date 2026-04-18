# NovaMind AI Content Pipeline

> A full-stack AI-powered marketing automation system that generates blog posts and personalized newsletters, distributes them via HubSpot CRM, tracks engagement metrics, and continuously optimizes content using AI insights.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Groq](https://img.shields.io/badge/Groq-llama3--70b-orange)](https://groq.com/)
[![HubSpot](https://img.shields.io/badge/HubSpot-CRM-ff7a59)](https://www.hubspot.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [End-to-End Flow Diagram](#end-to-end-flow-diagram)
- [Tech Stack](#tech-stack)
- [Tools, APIs, and Models Used](#tools-apis-and-models-used)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Assumptions & Design Decisions](#assumptions--design-decisions)
- [Prerequisites](#prerequisites)
- [Instructions to Run Locally](#instructions-to-run-locally)
- [HubSpot Setup Guide](#hubspot-setup-guide)
- [Workflow Walkthrough](#workflow-walkthrough)
- [Error Handling Strategy](#error-handling-strategy)
- [Screenshots](#screenshots)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER / BROWSER                                │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │ HTTP (port 5173)
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React 18 + Vite)                          │
│                                                                             │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │Dashboard│  │ Generate │  │Campaigns │  │Analytics │  │  Contacts    │  │
│  └─────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────────┘  │
│                                                                             │
│  State: Zustand  │  Data: TanStack Query v5  │  UI: shadcn/ui + Tailwind  │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │ /api/* proxy (Vite → localhost:4000)
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express.js + TypeScript)                      │
│                                                                             │
│  ┌────────────────┐  ┌──────────────────┐  ┌───────────────────────────┐   │
│  │   Middleware    │  │     Routes       │  │       Services            │   │
│  │ - Error Handler│  │ - /generate      │  │ - Content Generation      │   │
│  │ - Zod Validate │  │ - /campaigns     │  │ - Campaign Orchestration  │   │
│  │ - Pino Logger  │  │ - /analytics     │  │ - HubSpot Integration     │   │
│  └────────────────┘  │ - /insights      │  │ - Analytics Simulation    │   │
│                       │ - /contacts      │  │ - Contacts Management     │   │
│                       └──────────────────┘  └───────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     AI Prompt Templates                             │    │
│  │  blogGeneration │ newsletterGeneration │ performanceAnalysis │ topic│    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└──────────┬──────────────────┬──────────────────────┬────────────────────────┘
           │                  │                      │
           ▼                  ▼                      ▼
┌──────────────────┐ ┌────────────────┐  ┌───────────────────────┐
│   PostgreSQL     │ │   Groq API     │  │    HubSpot CRM API    │
│   (Supabase)     │ │ llama3-70b-8192│  │                       │
│                  │ │                │  │ - Contacts API        │
│ - Campaigns      │ │ - Blog Gen     │  │ - Email API           │
│ - Newsletters    │ │ - Newsletter   │  │ - Engagements API     │
│ - Contacts       │ │ - Analysis     │  │ - Search API          │
│ - Metrics        │ │ - Topic Ideas  │  │                       │
│ - Suggestions    │ │                │  │                       │
└──────────────────┘ └────────────────┘  └───────────────────────┘
```

---

## End-to-End Flow Diagram

This is the complete lifecycle of a single campaign:

```
USER ENTERS TOPIC
       │
       ▼
┌──────────────────┐
│  POST /generate  │──────── Groq API: Generate blog outline + draft
│                  │──────── Groq API: Generate 3 newsletter variants (parallel)
│                  │──────── Store Campaign + Newsletters in PostgreSQL
└────────┬─────────┘
         │  Returns: blog draft + 3 persona newsletters (STRATEGIST, BUILDER, EXPLORER)
         ▼
┌──────────────────┐
│  USER REVIEWS    │
│  - Approve blog  │
│  - Approve each  │◄──── Optional: POST /generate/:id/regenerate
│    newsletter    │          (sends revision instructions to Groq)
│  - Or regenerate │
└────────┬─────────┘
         │  All 3 newsletters approved
         ▼
┌──────────────────────┐
│  POST /campaigns/    │
│      :id/approve     │──── Update Campaign.status → APPROVED
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│  POST /campaigns/    │
│      :id/send        │
│                      │──── 1. Sync contacts to HubSpot (batch upsert)
│                      │──── 2. Create email drafts in HubSpot (per persona)
│                      │──── 3. Trigger email sends (per persona segment)
│                      │──── 4. Log campaign as HubSpot engagement note
│                      │──── 5. Update DB: status → SENT, timestamps, HubSpot IDs
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│  GET /analytics/     │
│     :campaignId      │──── Simulate per-persona metrics (open rate, CTR, unsubs)
│                      │──── Groq API: Generate AI performance summary
│                      │──── Store metrics + AI insight in PostgreSQL
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│  GET /insights/      │
│     topics           │──── Query last 28 days of metrics
│                      │──── Groq API: Suggest 3 next topics based on data
│                      │──── Store suggestions in PostgreSQL
└──────────────────────┘
```

---

## Tech Stack

### Frontend

| Technology             | Version | Role                                |
|------------------------|---------|-------------------------------------|
| React                  | 18      | UI framework                        |
| TypeScript             | 5.7     | Type safety                         |
| Vite                   | 6.1     | Build tool + dev server             |
| Tailwind CSS           | 3.4     | Utility-first styling               |
| shadcn/ui              | —       | Accessible component primitives     |
| React Router           | 6.28    | Client-side routing                 |
| Zustand                | 5.0     | Lightweight global state management |
| TanStack Query         | 5.66    | Server state, caching, mutations    |
| Recharts               | 2.15    | Bar charts, line charts             |
| Lucide React           | 0.474   | Icon library                        |
| react-hot-toast        | 2.4     | Toast notifications                 |
| react-markdown         | 9.0     | Markdown rendering for blog preview |
| Axios                  | 1.7     | HTTP client                         |

### Backend

| Technology             | Version | Role                                |
|------------------------|---------|-------------------------------------|
| Node.js                | 20+     | Runtime                             |
| Express.js             | 4.21    | HTTP server framework               |
| TypeScript             | 5.7     | Type safety                         |
| Prisma                 | 6.4     | ORM + migrations                    |
| Zod                    | 3.24    | Request validation                  |
| Pino                   | 9.6     | Structured JSON logging             |
| groq-sdk               | 0.9     | Groq API client                     |
| @hubspot/api-client    | 12.0    | HubSpot CRM SDK                    |

### Infrastructure

| Technology             | Role                                |
|------------------------|-------------------------------------|
| PostgreSQL (Supabase)  | Primary relational database         |
| Docker Compose         | Optional local Postgres             |

---

## Tools, APIs, and Models Used

### Groq API (AI Inference)

- **Model**: `llama3-70b-8192` (Meta LLaMA 3 70B, hosted by Groq)
- **Why Groq**: Ultra-fast inference (~2-5 seconds per generation vs 10-30s on other providers)
- **Usage in this project**:
  1. **Blog generation** — Takes a topic → produces a markdown outline + 400-600 word blog post
  2. **Newsletter generation** — Takes the blog draft + persona description → produces a persona-targeted email (subject + body). Called 3x in parallel for STRATEGIST, BUILDER, EXPLORER
  3. **Newsletter regeneration** — Takes the original body + user's revision instructions → produces updated version
  4. **Performance analysis** — Takes campaign metrics JSON → produces a 3-4 sentence actionable insight
  5. **Topic suggestion** — Takes 4 weeks of metrics history → suggests 3 data-driven blog topics
- **Retry logic**: Exponential backoff on HTTP 429 (rate limit) and 503 (service unavailable), up to 3 retries

### HubSpot CRM API

- **Account type**: Free Developer Account (Private App authentication)
- **Endpoints used**:
  - `POST /crm/v3/objects/contacts/batch/upsert` — Sync contacts with persona property
  - `POST /marketing/v3/emails` — Create marketing email drafts
  - `POST /marketing/v3/emails/:id/send` — Trigger email send (simulated on free accounts)
  - `POST /engagements/v1/engagements` — Log campaign as a CRM note
  - `POST /crm/v3/objects/contacts/search` — Query contacts by persona segment
- **Custom property**: `novamind_persona` (enumeration: STRATEGIST, BUILDER, EXPLORER)

### PostgreSQL (via Supabase)

- **6 tables**: Contact, Campaign, Newsletter, CampaignMetrics, NewsletterMetrics, TopicSuggestion
- **Managed via**: Prisma ORM with full migration support
- **Connection**: Standard PostgreSQL connection string

---

## Project Structure

```
novamind-pipeline/
├── .env.example              # Template for environment variables
├── .env                      # Actual secrets (git-ignored)
├── .gitignore
├── package.json              # Root monorepo scripts
├── docker-compose.yml        # Optional local Postgres
├── README.md                 # This file
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma     # Full database schema (6 models, 3 enums)
│   │   └── seed.ts           # Seeds 30 mock contacts (10 per persona)
│   └── src/
│       ├── index.ts           # Express server entry point
│       ├── config.ts          # Zod-validated env loader
│       ├── types/index.ts     # Shared TypeScript interfaces
│       ├── lib/
│       │   ├── groq.ts        # Groq client + retryWithBackoff helper
│       │   ├── hubspot.ts     # HubSpot client singleton
│       │   └── prisma.ts      # Prisma client singleton
│       ├── prompts/
│       │   ├── blogGeneration.ts
│       │   ├── newsletterGeneration.ts
│       │   ├── performanceAnalysis.ts
│       │   └── topicSuggestion.ts
│       ├── middleware/
│       │   ├── errorHandler.ts      # Global error handler (ApiError, Zod, Prisma, HubSpot)
│       │   ├── validateRequest.ts   # Zod schema middleware factory
│       │   └── requestLogger.ts     # Pino HTTP logger
│       ├── services/
│       │   ├── contentGeneration.service.ts   # AI blog + newsletter generation
│       │   ├── hubspot.service.ts             # All HubSpot API operations
│       │   ├── campaign.service.ts            # Campaign lifecycle (approve, send)
│       │   ├── analytics.service.ts           # Metrics simulation + AI analysis
│       │   └── contacts.service.ts            # Contact CRUD
│       └── routes/
│           ├── index.ts               # Mount all routers
│           ├── generation.routes.ts   # POST /generate, POST /generate/:id/regenerate
│           ├── campaigns.routes.ts    # CRUD + approve + send
│           ├── contacts.routes.ts     # GET /contacts, POST /contacts/sync
│           ├── analytics.routes.ts    # GET /analytics/:id, GET /analytics/summary
│           └── insights.routes.ts     # GET /insights/topics
│
└── frontend/
    ├── package.json
    ├── vite.config.ts         # Vite + /api proxy to backend
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx           # React root + QueryClient + Router + Toaster
        ├── App.tsx            # Route definitions (6 pages)
        ├── index.css          # Tailwind + CSS variables (purple theme)
        ├── lib/utils.ts       # cn() utility for Tailwind class merging
        ├── types/index.ts     # All shared frontend TypeScript types
        ├── store/pipelineStore.ts   # Zustand global state
        ├── api/
        │   ├── client.ts       # Axios instance + error interceptor
        │   ├── generation.ts   # useGenerateContent, useRegenerateNewsletter
        │   ├── campaigns.ts    # useCampaigns, useSendCampaign, etc.
        │   ├── analytics.ts    # useAnalyticsSummary, useTopicSuggestions
        │   └── contacts.ts     # useContacts, useSyncContacts
        ├── pages/
        │   ├── Dashboard.tsx        # Metrics overview + topic suggestions
        │   ├── Generate.tsx         # Full generation workflow (4 steps)
        │   ├── Campaigns.tsx        # Campaign list with filters
        │   ├── CampaignDetail.tsx   # Single campaign + metrics
        │   ├── Analytics.tsx        # Charts + AI insights
        │   └── Contacts.tsx         # Contact table + HubSpot sync
        └── components/
            ├── layout/          # Sidebar, Header, PageWrapper
            ├── generation/      # TopicForm, BlogPreview, PersonaCard, RegenerateModal
            ├── campaigns/       # CampaignCard, CampaignStatus, SendButton
            ├── analytics/       # MetricsGrid, PerformanceChart, AIInsightCard, TopicSuggestions
            ├── contacts/        # ContactTable, PersonaBadge
            └── ui/              # shadcn/ui: Button, Card, Input, Badge, Dialog, Tabs, etc.
```

---

## Database Schema

```
┌──────────────┐       ┌────────────────┐       ┌───────────────────┐
│   Contact    │       │    Campaign    │       │   Newsletter      │
├──────────────┤       ├────────────────┤       ├───────────────────┤
│ id (cuid)    │       │ id (cuid)      │◄──┐   │ id (cuid)         │
│ email (uniq) │       │ topic          │   │   │ campaignId (FK)   │──► Campaign
│ firstName    │       │ status (enum)  │   │   │ persona (enum)    │
│ lastName     │       │ blogDraft      │   │   │ subject           │
│ persona (enum)│      │ blogOutline    │   │   │ body              │
│ hubspotContactId?│   │ hubspotCampaignId?││   │ status (enum)     │
│ createdAt    │       │ sentAt?        │   │   │ hubspotEmailId?   │
│ updatedAt    │       │ createdAt      │   │   │ approvedAt?       │
└──────────────┘       │ updatedAt      │   │   │ sentAt?           │
                       └────────────────┘   │   └───────────────────┘
                              │             │            │
                              ▼             │            ▼
                       ┌────────────────┐   │   ┌───────────────────┐
                       │CampaignMetrics │   │   │NewsletterMetrics  │
                       ├────────────────┤   │   ├───────────────────┤
                       │ id (cuid)      │   │   │ id (cuid)         │
                       │ campaignId(uniq)│──┘   │ newsletterId(uniq)│──► Newsletter
                       │ totalContacts  │       │ persona (enum)    │
                       │ totalSent      │       │ openRate          │
                       │ fetchedAt      │       │ clickRate         │
                       └────────────────┘       │ unsubscribeRate   │
                                                │ totalDelivered    │
┌──────────────────┐                            │ totalOpens        │
│ TopicSuggestion  │                            │ totalClicks       │
├──────────────────┤                            │ aiSummary?        │
│ id (cuid)        │                            │ recordedAt        │
│ suggestedTopic   │                            └───────────────────┘
│ rationale        │
│ basedOnMetrics   │
│   Since           │
│ createdAt        │
└──────────────────┘

Enums:
  Persona          = STRATEGIST | BUILDER | EXPLORER
  CampaignStatus   = DRAFT | APPROVED | SENT
  NewsletterStatus = DRAFT | APPROVED | SENT
```

---

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/health` | Health check | None |
| `POST` | `/api/generate` | Generate blog + 3 newsletter variants from a topic | None |
| `POST` | `/api/generate/:campaignId/regenerate` | Regenerate a newsletter with revision instructions | None |
| `GET` | `/api/campaigns` | List campaigns (paginated, filterable by status) | None |
| `GET` | `/api/campaigns/:id` | Get single campaign with newsletters + metrics | None |
| `POST` | `/api/campaigns/:id/approve` | Approve entire campaign (blog + all newsletters) | None |
| `POST` | `/api/campaigns/:id/approve/newsletter/:newsletterId` | Approve a single newsletter variant | None |
| `POST` | `/api/campaigns/:id/send` | Send campaign: sync contacts, create emails, trigger sends | None |
| `GET` | `/api/analytics/:campaignId` | Get/simulate metrics for a sent campaign + AI summary | None |
| `GET` | `/api/analytics/summary` | Aggregate analytics across all sent campaigns | None |
| `GET` | `/api/insights/topics` | AI-powered next topic suggestions based on last 4 weeks | None |
| `GET` | `/api/contacts` | List all contacts with persona breakdown | None |
| `POST` | `/api/contacts/sync` | Sync all local contacts to HubSpot | None |

---

## Assumptions & Design Decisions

### Mocked / Simulated Data

| What | How | Why |
|------|-----|-----|
| **30 seed contacts** | Prisma seed script creates 10 per persona with realistic names/emails | No real user data; demonstrates persona segmentation |
| **Email delivery** | HubSpot API calls are real, but free/test accounts don't deliver to actual inboxes | Free tier limitation; API integration is fully wired |
| **Newsletter metrics** | Simulated using persona-specific statistical distributions (e.g., STRATEGIST: 28-42% open rate, BUILDER: 10-18% click rate) | Real HubSpot analytics require paid plans + actual email delivery |
| **AI performance summaries** | Generated by Groq LLM from the simulated metrics JSON | Demonstrates the AI-in-the-loop analytics pattern |
| **Topic suggestions** | Generated by Groq LLM from last 28 days of stored metrics | Falls back to general suggestions when no campaign history exists |

### Simulated Metric Ranges (Per Persona)

| Persona | Open Rate | Click Rate | Unsubscribe Rate | Behavior Rationale |
|---------|-----------|------------|-------------------|--------------------|
| STRATEGIST | 28-42% | 6-12% | 0.1-0.3% | Reads everything, but clicks selectively |
| BUILDER | 22-35% | 10-18% | 0.2-0.5% | Lower open rate, but clicks on walkthroughs/how-tos |
| EXPLORER | 18-30% | 4-10% | 0.4-1.0% | Curious but price-sensitive, highest churn |

### Design Decisions

- **No authentication** — This is a single-user internal marketing tool. Auth can be added via middleware.
- **No cron/scheduling** — Campaigns are manually triggered. Scheduling could be added with `node-cron` or a job queue.
- **No real email templates** — HubSpot email drafts use plain body text. Rich HTML templates would require HubSpot's drag-and-drop editor.
- **Monorepo without Turborepo** — Simple `concurrently` for dev mode. Turborepo can be added for build caching at scale.
- **Groq over OpenAI** — Groq's inference speed (~2-5s) makes the generation workflow feel responsive. The LLaMA 3 70B model quality is comparable to GPT-3.5-turbo for this use case.

---

## Prerequisites

| Requirement | Where to Get It |
|-------------|-----------------|
| **Node.js 20+** | [nodejs.org](https://nodejs.org/) |
| **PostgreSQL** | [Supabase (free)](https://supabase.com/) or Docker |
| **Groq API Key** | [console.groq.com](https://console.groq.com/) (free) |
| **HubSpot Account** | [app.hubspot.com/developer](https://app.hubspot.com/signup/developer) (free) |

---

## Instructions to Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/novamind-pipeline.git
cd novamind-pipeline
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your real values:

```env
GROQ_API_KEY=gsk_your_actual_key_here
GROQ_MODEL=llama3-70b-8192
HUBSPOT_ACCESS_TOKEN=pat-na1-your_token_here
HUBSPOT_PORTAL_ID=12345678
DATABASE_URL=postgresql://postgres.xxx:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres
PORT=4000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Install Dependencies & Set Up Database

```bash
# Backend
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
cd ..

# Frontend
cd frontend
npm install
cd ..
```

### 4. Start the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → NovaMind API running on http://localhost:4000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

### 5. Open in Browser

Navigate to **http://localhost:5173**

### Alternative: Local Postgres via Docker

If you don't want Supabase, run Postgres locally:

```bash
docker-compose up -d
```

Then set in `.env`:
```
DATABASE_URL=postgresql://novamind:novamind_secret@localhost:5432/novamind
```

---

## HubSpot Setup Guide

1. Create a free account at [app.hubspot.com/developer](https://app.hubspot.com/signup/developer)
2. Go to **Settings → Integrations → Private Apps**
3. Create a private app named `NovaMind` with these scopes:
   - `crm.objects.contacts.read`
   - `crm.objects.contacts.write`
   - `marketing.emails.write`
   - `marketing.emails.read`
4. Copy the access token to your `.env` file
5. Create a **custom contact property**:
   - Go to **Settings → Properties → Contact Properties**
   - Create property: `novamind_persona`, type: `Enumeration`
   - Add options: `STRATEGIST`, `BUILDER`, `EXPLORER`

---

## Workflow Walkthrough

### 1. Generate Content (`/generate`)
Enter a blog topic → AI generates a blog post + 3 persona-specific newsletter variants

### 2. Review & Approve
Read the blog draft (rendered as markdown) → Approve or regenerate. Review each newsletter — approve individually or request changes with specific instructions sent back to AI.

### 3. Send Campaign (`/campaigns/:id/send`)
Once approved → Syncs contacts to HubSpot, creates email drafts per persona, triggers sends, logs the campaign.

### 4. Analyze Performance (`/analytics`)
View simulated per-persona metrics (open rate, CTR, unsubscribe rate) visualized in bar + line charts. Read AI-generated performance summaries.

### 5. Optimize Next Campaign (`/dashboard`)
Dashboard shows AI-powered topic suggestions based on the last 4 weeks of performance data.

---

## Error Handling Strategy

| Error Source | Handling |
|-------------|----------|
| **Groq 429 (rate limit)** | Exponential backoff retry (up to 3x) |
| **Groq 503 (unavailable)** | Retry + user-facing "AI service temporarily unavailable" |
| **HubSpot 401/403** | Surface as "Check your access token / app scopes" |
| **HubSpot 429** | Surface as "Rate limit exceeded, try again later" |
| **Prisma P2002** | Return 409 "Unique constraint violation" |
| **Prisma P2025** | Return 404 "Record not found" |
| **Zod validation** | Return 400 with `{ field: errorMessage }` |
| **Frontend errors** | TanStack Query `onError` → toast notification (never raw error objects) |

---

## Screenshots

> **Note**: After running the app, you'll see:
> - **Dashboard** — 4 metric cards, recent campaigns list, AI topic suggestions
> - **Generate** — 4-step workflow: topic input → blog preview → newsletter cards → send
> - **Campaigns** — Filterable list with status badges (Draft / Approved / Sent)
> - **Analytics** — Grouped bar chart + line chart + AI insight cards
> - **Contacts** — Sortable table with persona badges and HubSpot sync status

---

## License

MIT
