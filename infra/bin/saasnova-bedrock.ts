#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { SaasNovaBedrockStack } from "../lib/saasnova-bedrock-stack";

const app = new cdk.App();

new SaasNovaBedrockStack(app, "SaasNovaBedrockStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "us-east-1",
  },
  description: "SaaSNova Bedrock Agent, Knowledge Base S3 corpus, and action Lambdas",
});
