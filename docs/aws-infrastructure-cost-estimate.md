# SaaSNova Website — AWS Infrastructure & Monthly Cost Estimate

> **Scope:** Estimated monthly AWS cloud infrastructure costs to run the dynamic SaaSNova website, Admin CMS, database, media storage, and AI chatbot / knowledge base.

---

## 1. Total Cost Per Month (Executive Summary)

> **Estimated Total Monthly AWS Cost:**
> * **Year 1 (with AWS Free Tier):** **~$14 – $33 / month** *(Recommended Lean Setup)*
> * **Standard Ongoing (Post-Free Tier):** **~$29 – $57 / month** *(Recommended Lean Setup)*

| Cost Category | Year 1 (With AWS Free Tier) | Post-Free Tier (Standard On-Demand) | Estimated Annual (Post-Free Tier) |
| :--- | :--- | :--- | :--- |
| **Core Platform** *(Website, CMS, Database, CDN, Media, Email)* | ~$12.00 – $17.00 / mo | ~$27.00 – $41.00 / mo | ~$324 – $492 / yr |
| **AI Chatbot & Knowledge Base — Option A** *(Serverless / Bedrock)* | ~$2.00 – $16.00 / mo | ~$2.00 – $16.00 / mo | ~$24 – $192 / yr |
| **TOTAL COST PER MONTH (Option A — Recommended)** | **~$14.00 – $33.00 / mo** | **~$29.00 – $57.00 / mo** | **~$348 – $684 / yr** |
| *AI Add-On — Option B (Dedicated Always-On Service)* | *~$17.00 – $40.00 / mo* | *~$17.00 – $40.00 / mo* | *~$204 – $480 / yr* |
| **TOTAL COST PER MONTH (Option B — Dedicated AI Service)** | **~$29.00 – $57.00 / mo** | **~$44.00 – $81.00 / mo** | **~$528 – $972 / yr** |

---

## 2. Core Platform Infrastructure Breakdown

| Infrastructure Component | AWS Service & Sizing | Purpose | Est. Monthly Cost (Post-Free Tier) | Year 1 (AWS Free Tier) |
| :--- | :--- | :--- | :--- | :--- |
| **Application Hosting** | **AWS Elastic Beanstalk / EC2** (`t4g.small` — 2 vCPU, 2 GB RAM) | Hosts the live website, APIs, and Admin Portal | ~$12.00 – $15.00 | ~$12.00 – $15.00 |
| **Managed Database** | **Amazon RDS for PostgreSQL** (`db.t4g.micro`, Single-AZ, 20 GB SSD + automated backups) | Stores website content, leads, support tickets, partners, subscribers, and audit logs | ~$13.00 – $16.00 | **$0.00** *(750 hrs/mo free for 12 mos)* |
| **Global CDN** | **Amazon CloudFront** | Fast global page delivery, caching, and traffic routing | ~$1.00 – $5.00 | **$0.00** *(1 TB/mo free tier)* |
| **Media & File Storage** | **Amazon S3** (5–20 GB storage) | Stores brand logos, team portraits, blog imagery, and downloadable assets | ~$0.50 – $2.00 | **$0.00 – $0.50** *(5 GB free for 12 mos)* |
| **Transactional Email** | **Amazon SES** (< 5,000 emails/mo) | Sends lead notifications, ticket confirmations, and password resets | ~$0.00 – $0.50 | ~$0.00 – $0.50 |
| **HTTPS / SSL Certificates** | **AWS Certificate Manager (ACM)** | Auto-renewing SSL/TLS certificates for `saasnova.ai` | **$0.00** | **$0.00** |
| **Environment Secrets** | **AWS Systems Manager Parameter Store** (Standard) | Secure storage for environment keys and credentials | **$0.00** | **$0.00** |
| **Monitoring & Logs** | **Amazon CloudWatch** | Server health alarms and error logging | ~$0.00 – $2.00 | ~$0.00 – $1.00 |
| **Domain / DNS** | **GoDaddy** *(existing)* or **Amazon Route 53** | Domain registration and DNS management | **$0.00** *(GoDaddy)* / ~$0.50 *(Route 53)* | **$0.00** *(GoDaddy)* / ~$0.50 *(Route 53)* |
| **Core Subtotal** | | | **~$27 – $41 / month** | **~$12 – $17 / month** |

---

## 3. AI Chatbot & Knowledge Base Infrastructure Breakdown

| AI Component | AWS Service & Sizing | Purpose | Est. Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Vector Knowledge Storage** | **PostgreSQL `pgvector`** *(hosted inside the existing RDS database above)* | Stores indexed website and document embeddings for grounded AI answers | **$0.00 extra** *(eliminates ~$50–$70/mo for a standalone vector database)* |
| **Document & Site Indexing** | **Amazon Bedrock Embeddings** | Converts website pages and knowledge docs into searchable vectors | **< $1.00 / month** |
| **AI Chat Responses** | **Amazon Bedrock LLM** *(pay-per-token)* | Generates visitor chatbot responses (~1,000–5,000 chat interactions/month) | **~$2.00 – $15.00 / month** |
| **AI Service Runtime** | **Option A:** Serverless (**AWS Lambda** / Integrated) — pay per request<br>**Option B:** Dedicated (**AWS App Runner**, 0.25–0.5 vCPU) — always warm | Executes retrieval and response streaming | **Option A:** ~$0.00 – $2.00 / mo<br>**Option B:** ~$15.00 – $25.00 / mo |
| **AI Subtotal** | | | **~$2 – $16 / mo** *(Option A)*<br>**~$17 – $40 / mo** *(Option B)* |

---

## 4. Combined Total Cost Per Month Rollup

| Total Infrastructure Package | Year 1 Total / Month | Ongoing Total / Month |
| :--- | :--- | :--- |
| **Core Platform + Option A (Serverless AI — Recommended)** | **~$14 – $33 / month** | **~$29 – $57 / month** |
| **Core Platform + Option B (Dedicated AI Service)** | **~$29 – $57 / month** | **~$44 – $81 / month** |

---

## 5. Built-In Cost Efficiency Measures

* **Existing CloudFront & S3 Reused:** Keeps current CDN and storage foundations while expanding to support dynamic capabilities.
* **No Separate Vector Database:** Using vector indexing inside Amazon RDS avoids an additional ~$50–$70/month third-party database bill.
* **No NAT Gateway Fees:** Network topology avoids managed NAT Gateways, saving ~$32–$45/month in idle networking charges.
* **Optional Annual Savings:** Committing to a 1-Year AWS Savings Plan / Reserved Instance for compute and database typically lowers those costs by an additional **25–35%**.

---

## 6. Assumptions & Billing Notes

* Estimates are based on standard **`us-east-1` (N. Virginia)** on-demand pricing for a B2B SaaS marketing site with low-to-moderate traffic (~5,000–25,000 monthly visits) and ~1,000–5,000 AI chatbot interactions per month.
* AWS services are billed on actual consumption (bandwidth, storage, email volume, and AI token usage); costs scale proportionally if traffic or chatbot usage grows significantly.
* HubSpot CRM integration uses your existing HubSpot plan and incurs no additional AWS cost.
