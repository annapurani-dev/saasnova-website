# pgvector on Amazon RDS (Bedrock Knowledge Base)

Run this on the **RDS** instance used by SaaSNova after the extension is allowed:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Do not rely on the Prisma migration to install `vector` — local Postgres may not ship the extension control file, and Bedrock manages its own vector table layout after the extension exists.
