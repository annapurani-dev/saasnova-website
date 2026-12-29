import { S3Client } from "@aws-sdk/client-s3";
import {
  BedrockAgentClient,
} from "@aws-sdk/client-bedrock-agent";
import {
  BedrockAgentRuntimeClient,
} from "@aws-sdk/client-bedrock-agent-runtime";
import {
  BedrockRuntimeClient,
} from "@aws-sdk/client-bedrock-runtime";

const region =
  process.env.BEDROCK_AWS_REGION ||
  process.env.AWS_REGION ||
  process.env.AWS_DEFAULT_REGION ||
  "us-east-1";

function getAwsClientConfig() {
  const accessKeyId = process.env.BEDROCK_AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.BEDROCK_AWS_SECRET_ACCESS_KEY?.trim();
  if (accessKeyId && secretAccessKey) {
    return {
      region,
      credentials: { accessKeyId, secretAccessKey },
    };
  }
  return { region };
}

let s3: S3Client | null = null;
let bedrockAgent: BedrockAgentClient | null = null;
let bedrockAgentRuntime: BedrockAgentRuntimeClient | null = null;
let bedrockRuntime: BedrockRuntimeClient | null = null;

export function getAwsRegion() {
  return region;
}

export function getS3Client() {
  if (!s3) s3 = new S3Client(getAwsClientConfig());
  return s3;
}

export function getBedrockAgentClient() {
  if (!bedrockAgent) bedrockAgent = new BedrockAgentClient(getAwsClientConfig());
  return bedrockAgent;
}

export function getBedrockAgentRuntimeClient() {
  if (!bedrockAgentRuntime) {
    bedrockAgentRuntime = new BedrockAgentRuntimeClient(getAwsClientConfig());
  }
  return bedrockAgentRuntime;
}

export function getBedrockRuntimeClient() {
  if (!bedrockRuntime) {
    bedrockRuntime = new BedrockRuntimeClient(getAwsClientConfig());
  }
  return bedrockRuntime;
}

export function isBedrockAgentConfigured() {
  return Boolean(
    process.env.BEDROCK_AGENT_ID && process.env.BEDROCK_AGENT_ALIAS_ID
  );
}

export function isBedrockKnowledgeBaseConfigured() {
  return Boolean(process.env.BEDROCK_KNOWLEDGE_BASE_ID);
}

export function isBedrockConfigured() {
  return isBedrockAgentConfigured() || isBedrockKnowledgeBaseConfigured();
}

export function getBedrockModelId() {
  return (
    process.env.BEDROCK_MODEL_ARN ||
    process.env.BEDROCK_MODEL_ID ||
    "amazon.nova-lite-v1:0"
  );
}

export function getBedrockModelArn() {
  if (process.env.BEDROCK_MODEL_ARN) {
    return process.env.BEDROCK_MODEL_ARN;
  }
  const modelId = process.env.BEDROCK_MODEL_ID || "amazon.nova-lite-v1:0";
  return `arn:aws:bedrock:${region}::foundation-model/${modelId}`;
}

export function getKnowledgeBucket() {
  return process.env.KB_S3_BUCKET || process.env.SAASNOVA_KB_BUCKET || "";
}
