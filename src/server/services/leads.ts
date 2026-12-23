import { submitToHubSpotForm } from "@/server/services/hubspot";
import { chatLeadForm } from "@/server/services/hubspotForms";

export async function syncChatLeadToHubSpot(input: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  pageUri?: string;
}) {
  return submitToHubSpotForm({
    ...chatLeadForm({
      ...input,
      message: `Started a conversation with the Spark chatbot${input.pageUri ? ` on ${input.pageUri}` : ""}.`,
    }),
    pageUri: input.pageUri || "https://www.saasnova.ai/",
    pageName: "Spark Chatbot | SaaSNova",
  });
}
