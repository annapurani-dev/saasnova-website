/**
 * CLI helper: export published website content into knowledge metadata
 * (and S3 when KB_S3_BUCKET is configured), then optionally start Bedrock ingestion.
 *
 * Usage: npx tsx scripts/sync-knowledge.ts
 */
import "dotenv/config";
import { syncWebsiteKnowledgeToS3 } from "../src/server/services/knowledgeSync";

async function main() {
  const result = await syncWebsiteKnowledgeToS3("cli");
  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        fileCount: result.fileCount,
        vectorDbStatus: result.state.vectorDbStatus,
        lastIndexedAt: result.state.lastIndexedAt,
        lastError: result.state.lastError,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
