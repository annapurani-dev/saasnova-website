import { submitToHubSpotForm } from "@/server/services/hubspot";

export async function syncChatLeadToHubSpot(input: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  pageUri?: string;
}) {
  return submitToHubSpotForm({
    formId: process.env.HUBSPOT_CONTACT_FORM_ID || "",
    fields: [
      { name: "firstname", value: input.firstName },
      { name: "lastname", value: input.lastName },
      { name: "email", value: input.email },
      { name: "company", value: input.company },
      {
        name: "message",
        value: `Started a conversation with the Spark chatbot${input.pageUri ? ` on ${input.pageUri}` : ""}.`,
      },
    ],
    pageUri: input.pageUri || "https://www.saasnova.ai/",
    pageName: "Spark Chatbot | SaaSNova",
  });
}
