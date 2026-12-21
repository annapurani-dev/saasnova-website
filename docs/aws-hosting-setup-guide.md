# SaaSNova Website — AWS Hosting Plan & Setup Tutorial

> **Scope:** Host the full SaaSNova Next.js website, Admin CMS, PostgreSQL data, media, email, and the Bedrock RAG chatbot using **AWS resources only**.  
> **Companion docs:** [aws-infrastructure-cost-estimate.md](./aws-infrastructure-cost-estimate.md), [infra/README.md](../infra/README.md)

---

## 1. What you are deploying

| Layer | AWS service | Purpose |
|---|---|---|
| Web app + APIs | Elastic Beanstalk (EC2 `t4g.small`) or EC2 + Node | Next.js site, Admin, `/api/*` |
| Database | Amazon RDS PostgreSQL (`db.t4g.micro`) + `pgvector` | CMS, leads, tickets, chat logs, Bedrock vector tables |
| Media + knowledge docs | Amazon S3 | Brand assets + chatbot corpus (`website/`, `company-docs/`) |
| CDN / TLS | CloudFront + ACM | HTTPS and global caching |
| Email | Amazon SES | Password resets, lead/ticket notifications |
| Secrets | SSM Parameter Store (+ optional Secrets Manager for RDS) | Env values, chatbot IDs |
| Chatbot | Amazon Bedrock Agent + Knowledge Base + Lambda | Spark RAG assistant |
| DNS | Route 53 (or keep GoDaddy DNS → CloudFront) | `saasnova.ai` |
| Observability | CloudWatch | App, RDS, Lambda, Bedrock logs/alarms |

**Region (default):** `us-east-1`

---

## 2. Prerequisites

1. AWS account with billing enabled and Bedrock model access approved for:
   - Amazon Nova Lite (or Claude / Titan — match the CDK stack foundation model)
   - Titan Embeddings G1 / V2 (or the embed model you choose for the Knowledge Base)
2. Domain ready (`saasnova.ai`)
3. Local tools:
   - AWS CLI v2 configured (`aws configure`)
   - Node.js 20+
   - Docker (optional, for local parity)
   - CDK CLI (`npm i -g aws-cdk` or use `npx` in `infra/`)
4. HubSpot form IDs and Calendly webhook URL (existing SaaSNova integrations)

---

## 3. Architecture (high level)

```text
Visitor → Route 53 / GoDaddy DNS
       → CloudFront (ACM cert)
       → Elastic Beanstalk / EC2 (Next.js)
            ├─ RDS PostgreSQL (app data + pgvector)
            ├─ S3 media bucket
            ├─ S3 knowledge bucket
            ├─ SES
            ├─ SSM parameters
            └─ Bedrock Agent Runtime (InvokeAgent)
                    ├─ Knowledge Base ← S3 corpus
                    │                 → RDS pgvector
                    └─ Action Lambda → /api/leads, /api/support, Calendly URL, page links
```

---

## 4. Step-by-step setup

### Step A — Networking basics

1. Create a VPC (default VPC is fine for lean setup) in `us-east-1`.
2. Note public subnets for Elastic Beanstalk and a subnet/security group plan for RDS.
3. **Cost note:** this guide avoids a NAT Gateway. Prefer:
   - Beanstalk/EC2 in a public subnet with a security group that only allows 80/443 from CloudFront (or ALB), **or**
   - VPC endpoints later if you move compute private.

### Step B — RDS PostgreSQL

1. Create RDS PostgreSQL 16 (or 15+ with `vector` support), instance class `db.t4g.micro`, Single-AZ, 20 GB gp3.
2. Security group: allow `5432` **only** from the Beanstalk/EC2 security group.
3. Create database `saasnova_db` and a strong master password (store in Secrets Manager or SSM SecureString).
4. Connection string form:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@RDS_ENDPOINT:5432/saasnova_db?schema=public&sslmode=require"
```

5. From a host that can reach RDS, enable pgvector:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### Step C — S3 buckets

1. **Media bucket** (e.g. `saasnova-media-<account>`): private, SSE-S3, CloudFront OAC later.
2. **Knowledge bucket**: created by CDK as `SaasNovaBedrockStack` output `KnowledgeBucketName`.
   - Prefixes: `website/` (exported CMS content), `company-docs/` (admin uploads).

### Step D — Deploy Bedrock chatbot infra (CDK)

```bash
cd infra
npm install
npx cdk bootstrap aws://ACCOUNT_ID/us-east-1
npx cdk deploy SaasNovaBedrockStack
```

Capture outputs:

- `KnowledgeBucketName` → `KB_S3_BUCKET`
- `BedrockAgentId` → `BEDROCK_AGENT_ID`
- `BedrockAgentAliasId` → `BEDROCK_AGENT_ALIAS_ID`
- `KnowledgeBaseRoleArn` → used when creating the Knowledge Base

SSM parameters written automatically:

- `/saasnova/chatbot/kb-s3-bucket`
- `/saasnova/chatbot/bedrock-agent-id`
- `/saasnova/chatbot/bedrock-agent-alias-id`
- `/saasnova/chatbot/aws-region`

### Step E — Create Bedrock Knowledge Base (S3 → RDS pgvector)

1. Amazon Bedrock console → **Knowledge bases** → Create.
2. IAM role: use `KnowledgeBaseRoleArn` from CDK (or let console create an equivalent role with S3 + RDS + Bedrock invoke).
3. Data source: S3 knowledge bucket (entire bucket or prefixes `website/`, `company-docs/`).
4. Embeddings model: Titan Embeddings (Bedrock).
5. Vector store: **Amazon RDS PostgreSQL** pointing at the same RDS instance (Bedrock will create its vector tables). Provide Secrets Manager secret for DB credentials and network access from Bedrock to RDS.
6. Sync the data source once.
7. Attach the Knowledge Base to agent `saasnova-gtm-assistant` and prepare a new agent version/alias if required.
8. Set app env:

```bash
BEDROCK_KNOWLEDGE_BASE_ID=...
BEDROCK_KB_DATA_SOURCE_ID=...
```

### Step F — ACM + CloudFront

1. Request a public ACM certificate in `us-east-1` for `saasnova.ai` and `www.saasnova.ai` (DNS validation).
2. Create CloudFront distribution:
   - Origin: Elastic Beanstalk / ALB / EC2
   - Viewer protocol: redirect HTTP → HTTPS
   - Alternate domain names + ACM cert
3. Point DNS A/AAAA (Alias) or CNAME to CloudFront.

### Step G — Elastic Beanstalk (Next.js)

1. Create an Elastic Beanstalk Node.js 20 platform environment (`t4g.small`).
2. Bundle or CI-build the app:

```bash
npm ci
npx prisma generate
npm run build
# Deploy `.next`, `public`, `package.json`, `node_modules` (or use EB Node build), `prisma/`
```

3. Set environment properties (EB console or `.ebextensions`):

| Key | Value |
|---|---|
| `DATABASE_URL` | RDS URL |
| `AUTH_SECRET` | long random secret |
| `HUBSPOT_*` | existing HubSpot IDs |
| `CALENDLY_WEBHOOK_SECRET` | optional shared secret |
| `AWS_REGION` | `us-east-1` |
| `KB_S3_BUCKET` | CDK output |
| `BEDROCK_AGENT_ID` | CDK output |
| `BEDROCK_AGENT_ALIAS_ID` | CDK output |
| `BEDROCK_KNOWLEDGE_BASE_ID` | KB id |
| `BEDROCK_KB_DATA_SOURCE_ID` | data source id |

4. Attach an instance profile with IAM permissions for:
   - `bedrock:InvokeAgent`
   - `s3:GetObject` / `PutObject` on knowledge (+ media) buckets
   - `bedrock:StartIngestionJob` (admin reindex)
   - `ssm:GetParameter` for `/saasnova/chatbot/*` (optional)

5. Run migrations and seed on first boot (EB container command or one-off bastion):

```bash
npx prisma migrate deploy
npx prisma db seed
```

6. Start command: `npm run start` (or `node server.js` if you add a custom server). Port: EB expects `process.env.PORT`.

### Step H — SES

1. Verify domain `saasnova.ai` in SES (DKIM).
2. Leave sandbox only after production access request if you need open recipient mail.
3. Wire transactional templates later for password reset / ticket ack (app can call SES SDK).

### Step I — Calendly webhook

1. Point Calendly webhook to `https://www.saasnova.ai/api/webhooks/calendly`.
2. If using `CALENDLY_WEBHOOK_SECRET`, send header `x-calendly-secret: <value>`.
3. Chatbot Calendly links include `utm_source=chatbot` and `utm_content=<sessionId>` so bookings attribute back to chat sessions.

### Step J — First knowledge sync

1. Sign in to `/admin`.
2. Open **Knowledge Base & Vector Indexer**.
3. Click **Trigger Site Re-Index** (exports published pages/resources to S3 and starts Bedrock ingestion when KB IDs are set).
4. Upload company `.md` / docs in the upload panel → re-index again.
5. Test Spark on the public site: ask for PDMaaS vs Ignite, request a booking CTA, open Support.

---

## 5. Deploy checklist (repeatable)

1. `git pull` / CI build Next.js
2. `npx prisma migrate deploy`
3. Deploy Beanstalk new version
4. If chatbot infra changed: `cd infra && npx cdk deploy`
5. Admin → Re-Index knowledge
6. Smoke test: `/`, `/contact`, `/support`, Spark chat, `/admin` login

---

## 6. Operations

| Task | How |
|---|---|
| Reindex chatbot knowledge | Admin RAG tab or `npx tsx scripts/sync-knowledge.ts` |
| View chat transcripts | Admin → Chat logs (`/api/admin/chat-sessions`) |
| Rotate secrets | Update SSM / EB env; recycle instances |
| Logs | CloudWatch: Beanstalk/EC2, Lambda action group, Bedrock |
| Rollback app | Beanstalk previous application version |
| Rollback infra | `cdk deploy` previous commit / CloudFormation stack rollback |

---

## 7. Security baseline

- RDS not publicly accessible.
- S3 buckets block public access; CloudFront OAC for media.
- Least-privilege instance role (no long-lived keys on EB if possible).
- `AUTH_SECRET` strong; admin cookie HttpOnly.
- Rate limit on `/api/chat` (built-in) + WAF on CloudFront recommended later.
- Do not put Bedrock credentials in the browser — only the Next.js `/api/chat` BFF calls `InvokeAgent`.

---

## 8. Cost pointer

See [aws-infrastructure-cost-estimate.md](./aws-infrastructure-cost-estimate.md) for the lean monthly range (core platform + Bedrock Option A). Avoid OpenSearch Serverless unless you outgrow RDS pgvector.

---

## 9. How the chatbot works (operator summary)

1. Visitor opens **Spark** (`ChatbotWidget` on every public page). Spark greets formally and shows a details card: name, email and company are all required before the chat input unlocks.
2. Browser calls **`POST /api/chat/start`**. The server creates the `chat_sessions` row and a **lead** (admin Leads + HubSpot dual-write; one lead per email per 24h), then returns a personalised welcome and the **Popular topics** chips.
3. Each turn calls **`POST /api/chat`** with message + session id + current path. Turns are persisted in **RDS** (`chat_sessions` / `chat_messages`). Both endpoints are rate limited per client.
4. Support requests get a short paragraph plus a **Go to Support** button (`/support`); partnership requests get a short paragraph plus an **Open Partnership Form** button (`/contact?type=partnership`).
5. Everything else goes to Bedrock **`InvokeAgent`** when configured (otherwise a local grounded responder using site link recommendations + indexed doc metadata). The agent retrieves from the **Knowledge Base** (S3 corpus embedded into **pgvector** on RDS) and may call the **action Lambda** for page links, Calendly URL, lead, or support ticket.
6. Response returns text, citations, and CTA buttons. The Calendly **Book a Call** button appears for booking, pricing or "talk to Jen" style questions, tagged with `utm_source=chatbot` and the session id.
7. Chat end: the **End chat** header button, or closing the widget after a conversation, shows a feedback card (1–5 stars, optional comment, Skip). After **15 minutes** of inactivity Spark asks "Are you still there?" with Continue / End chat; with no reply in **2 more minutes** the chat auto-ends. Feedback is saved via **`POST /api/chat/feedback`**.
8. Admin can upload company markdown, re-sync the corpus, and audit conversations (visitor name, company, end reason and star rating appear in Chat Logs).

---

## 10. File map in this repo

| Path | Role |
|---|---|
| `infra/` | CDK for S3, Bedrock Agent, action Lambda, SSM |
| `src/app/api/chat/route.ts` | Chat BFF |
| `src/server/services/chatbot.ts` | InvokeAgent + local fallback |
| `src/server/services/knowledgeSync.ts` | Export/upload + ingestion job |
| `src/components/ChatbotWidget.tsx` | Public Spark UI |
| `prisma/schema.prisma` | Chat + knowledge + RAG state models |
| `scripts/sync-knowledge.ts` | CLI reindex |
