export interface HubSpotField {
  name: string;
  value: string;
}

export interface HubSpotSubmitOptions {
  formId?: string;
  fields: HubSpotField[];
  pageUri: string;
  pageName: string;
}

export interface HubSpotSyncResult {
  synced: boolean;
  error: string | null;
}

export async function submitToHubSpotForm(
  options: HubSpotSubmitOptions
): Promise<HubSpotSyncResult> {
  const portalId = process.env.HUBSPOT_PORTAL_ID;
  const formId = options.formId;

  if (!portalId || !formId) {
    return {
      synced: false,
      error: "HubSpot portalId or formId not configured for this form",
    };
  }

  const endpoint = `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: options.fields.filter((f) => f.value !== ""),
        context: {
          pageUri: options.pageUri,
          pageName: options.pageName,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "Unknown HubSpot error");
      return {
        synced: false,
        error: `HubSpot HTTP ${response.status}: ${errText.slice(0, 240)}`,
      };
    }

    return { synced: true, error: null };
  } catch (error) {
    return {
      synced: false,
      error: error instanceof Error ? error.message : "HubSpot network failure",
    };
  }
}
