# SaaSNova Bedrock Chatbot Infrastructure

AWS CDK stack for:

- S3 knowledge corpus (`website/` + `company-docs/`)
- Bedrock Agent (Spark) with action group Lambda
- SSM parameters for the Next.js app
- IAM role ready for Bedrock Knowledge Base → RDS pgvector

## Deploy

```bash
cd infra
npm install
npx cdk bootstrap   # first time in the account/region
npx cdk deploy
```

## App environment after deploy

Copy stack outputs into the website `.env`:

```bash
AWS_REGION=us-east-1
KB_S3_BUCKET=<KnowledgeBucketName>
BEDROCK_AGENT_ID=<BedrockAgentId>
BEDROCK_AGENT_ALIAS_ID=<BedrockAgentAliasId>
BEDROCK_KNOWLEDGE_BASE_ID=<created in console after RDS pgvector KB>
BEDROCK_KB_DATA_SOURCE_ID=<data source id>
```

Or read from SSM:

- `/saasnova/chatbot/kb-s3-bucket`
- `/saasnova/chatbot/bedrock-agent-id`
- `/saasnova/chatbot/bedrock-agent-alias-id`
- `/saasnova/chatbot/aws-region`

## Knowledge Base (RDS pgvector)

1. Ensure RDS PostgreSQL has the `vector` extension (see Prisma migration).
2. In Amazon Bedrock → Knowledge bases, create a KB with:
   - Data source: the knowledge S3 bucket
   - Embeddings: Amazon Titan Embeddings or Cohere embed (Bedrock)
   - Vector store: Amazon RDS PostgreSQL (same DB as the site, dedicated schema/tables created by Bedrock)
3. Attach the KB to the agent (console: Agent → Knowledge bases).
4. Put `BEDROCK_KNOWLEDGE_BASE_ID` and `BEDROCK_KB_DATA_SOURCE_ID` in the app env.
5. Run **Admin → RAG Indexer → Reindex** (or `POST /api/admin/rag`) to export site content and start ingestion.

Full website hosting steps live in `docs/aws-hosting-setup-guide.md` after implementation.
