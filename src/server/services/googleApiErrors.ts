export function googleApiErrorMessage(error: unknown, product: "analytics" | "search"): string {
  const message = error instanceof Error ? error.message : String(error);
  const where =
    product === "analytics"
      ? "GA Admin → Property access management (Viewer role)"
      : "Search Console → Settings → Users and permissions (Restricted or Full)";

  if (/PERMISSION_DENIED|sufficient permission|User does not have/i.test(message)) {
    return `The service account doesn't have access yet. Add its email under ${where}.`;
  }
  if (/SERVICE_DISABLED|has not been used in project|is disabled/i.test(message)) {
    const api = product === "analytics" ? "Google Analytics Data API" : "Google Search Console API";
    return `The ${api} is not enabled for the service account's Google Cloud project.`;
  }
  if (/invalid_grant|DECODER|private key|PEM|JSON/i.test(message)) {
    return "The service account key is invalid. Re-download the JSON key and update GA_SERVICE_ACCOUNT_KEY.";
  }
  if (product === "analytics" && /NOT_FOUND|INVALID_ARGUMENT.*property/i.test(message)) {
    return "GA4 property not found. Check that GA4_PROPERTY_ID is the numeric Property ID (not the G- Measurement ID).";
  }
  if (product === "search" && /not found|siteUrl/i.test(message)) {
    return "Search Console property not found. Use sc-domain:saasnova.ai or the exact URL-prefix property, e.g. https://www.saasnova.ai/.";
  }
  return message;
}
