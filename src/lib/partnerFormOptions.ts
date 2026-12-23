/** Partner form options. AWS and Azure values must match the client's HubSpot forms exactly. */

export type PartnerCloud = "AWS" | "Azure" | "GCP";

export const INVITATION_OPTIONS: Record<PartnerCloud, readonly string[]> = {
  AWS: [
    "GTM Speaking Opportunities",
    "ISV Advisory Panels",
    "Co-Sell Enablement Sessions",
    "Marketplace GTM Workshops",
    "Networking & Ecosystem Events",
    "Founder Roundtables",
    "Special AWS Ecosystem Events",
  ],
  Azure: [
    "GTM Speaking Opportunities",
    "ISV Advisory Panels",
    "ISV Co-Sell Enablement Sessions",
    "Azure Marketplace GTM Workshops",
    "Networking & Ecosystem Events",
    "Founder Roundtables",
    "Special Microsoft Ecosystem Events",
  ],
  // HubSpot has no invitations field for Google Cloud; answers are added to the message.
  GCP: [
    "GTM Speaking Opportunities",
    "ISV Advisory Panels",
    "Co-Sell Deal Desk & Enablement",
    "Marketplace Activation Workshops",
    "Ecosystem Networking Events",
  ],
};

export const REFERRAL_OPTIONS: readonly string[] = [
  "LinkedIn",
  "Referral",
  "SaaSNova Event",
  "SaaSNova Website",
  "Other",
];
