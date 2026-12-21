import { S3Client } from "@aws-sdk/client-s3";
import {
  BedrockAgentClient,
} from "@aws-sdk/client-bedrock-agent";
import {
  BedrockAgentRuntimeClient,
} from "@aws-sdk/client-bedrock-agent-runtime";

const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";

let s3: S3Client | null = null;
let bedrockAgent: BedrockAgentClient | null = null;
let bedrockRuntime: BedrockAgentRuntimeClient | null = null;

export function getAwsRegion() {
  return region;
}

export function getS3Client() {
  if (!s3) s3 = new S3Client({ region });
  return s3;
}

export function getBedrockAgentClient() {
  if (!bedrockAgent) bedrockAgent = new BedrockAgentClient({ region });
  return bedrockAgent;
}

export function getBedrockAgentRuntimeClient() {
  if (!bedrockRuntime) bedrockRuntime = new BedrockAgentRuntimeClient({ region });
  return bedrockRuntime;
}

export function isBedrockConfigured() {
  return Boolean(
    process.env.BEDROCK_AGENT_ID && process.env.BEDROCK_AGENT_ALIAS_ID
  );
}

export function getKnowledgeBucket() {
  return process.env.KB_S3_BUCKET || process.env.SAASNOVA_KB_BUCKET || "";
}
