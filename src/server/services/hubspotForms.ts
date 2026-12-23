import { INVITATION_OPTIONS, REFERRAL_OPTIONS } from "@/lib/partnerFormOptions";
import type { HubSpotField } from "@/server/services/hubspot";

/**
 * Maps website form data to the client's HubSpot forms (hubspot-forms.json, 23 Dec 2026).
 * Dropdown values must match HubSpot exactly, so anything unrecognised is mapped or left out.
 */

export interface HubSpotFormPayload {
  formId: string | undefined;
  fields: HubSpotField[];
}

const CONTACT_MESSAGE_FIELD = "what_is_your_biggest_cloud_gtm_challenge_";

const MARKETPLACE_STATUSES = ["Listed on Multiple Clouds", "Listing in Progress", "Not Yet Listed"];

const SERVICE_FALLBACK = "Not Sure / Need Guidance";
const SERVICES = [
  "PDMaaS (Partner Development)",
  "PMMaaS (Partner Marketing)",
  "PALaaS (Alliance Leadership)",
  "Ignite (1-Month Sprint)",
  "SuperNova (4-Month Sprint)",
  "NovaX (6-Month Sprint)",
  SERVICE_FALLBACK,
];

const OPEN_APPLICATION = "Open Application";
const CAREER_ROLES = [
  "Partner Pipeline Executive - US (GTM-PPE-2026-US)",
  "Partner Pipeline Executive (London) - GTM-PPE-2026-EU",
  "HubSpot Associate - India (GTM-HUB-OPS-2026-IN)",
  "Cloud Engineer - India (TEC-ENG-2026-IN)",
];

function toHubSpotCloud(value: string): string {
  const clouds = [/aws|amazon/i, /azure|microsoft/i, /gcp|google/i].map((pattern) => pattern.test(value));
  if (/multi/i.test(value) || clouds.filter(Boolean).length > 1) return "Multiple";
  if (clouds[1]) return "Azure";
  if (clouds[2]) return "GCP";
  return "AWS";
}

/** Keeps answers HubSpot has no field for by listing them under the message. */
function withDetails(message: string, details: Record<string, string | null | undefined>): string {
  const lines = Object.entries(details)
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `${label}: ${value}`);
  return [message, lines.join("\n")].filter(Boolean).join("\n\n");
}

export function serviceInquiryForm(d: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  targetCloud: string;
  marketplaceStatus: string;
  serviceInterest: string;
  message: string;
}): HubSpotFormPayload {
  return {
    formId: process.env.HUBSPOT_CONTACT_FORM_ID,
    fields: [
      { name: "firstname", value: d.firstName },
      { name: "lastname", value: d.lastName },
      { name: "email", value: d.email },
      { name: "company", value: d.company },
      { name: "target_cloud_marketplace_s_", value: toHubSpotCloud(d.targetCloud) },
      {
        name: "current_marketplace_status",
        value: MARKETPLACE_STATUSES.includes(d.marketplaceStatus) ? d.marketplaceStatus : "",
      },
      {
        name: "primary_service_of_interest",
        value: SERVICES.includes(d.serviceInterest) ? d.serviceInterest : SERVICE_FALLBACK,
      },
      { name: CONTACT_MESSAGE_FIELD, value: d.message },
    ],
  };
}

/** Chat visitors never answered the dropdown questions, so those are left out. */
export function chatLeadForm(d: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  message: string;
}): HubSpotFormPayload {
  return {
    formId: process.env.HUBSPOT_CONTACT_FORM_ID,
    fields: [
      { name: "firstname", value: d.firstName },
      { name: "lastname", value: d.lastName },
      { name: "email", value: d.email },
      { name: "company", value: d.company },
      { name: CONTACT_MESSAGE_FIELD, value: d.message },
    ],
  };
}

export function partnershipInquiryForm(d: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  message: string;
  details: Record<string, string | null | undefined>;
}): HubSpotFormPayload {
  return {
    formId: process.env.HUBSPOT_PARTNER_FORM_ID,
    fields: [
      { name: "firstname", value: d.firstName },
      { name: "lastname", value: d.lastName },
      { name: "email", value: d.email },
      { name: "company_name", value: d.company },
      { name: "tell_us_what_you_re_looking_to_explore_together_", value: withDetails(d.message, d.details) },
    ],
  };
}

/** Partner page drawer: AWS and Azure have their own HubSpot forms, Google Cloud uses the contact form. */
export function cloudPartnerForm(d: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  cloudEcosystem: string;
  jobTitle: string;
  division: string;
  officeLocation: string;
  city: string;
  state: string;
  country: string;
  referralSource: string;
  focusArea: string;
  message: string;
}): HubSpotFormPayload {
  const person: HubSpotField[] = [
    { name: "firstname", value: d.firstName },
    { name: "lastname", value: d.lastName },
    { name: "email", value: d.email },
  ];
  const details = {
    "Job title": d.jobTitle,
    Division: d.division,
    "Office location": d.officeLocation,
    "Heard about us via": d.referralSource,
    Interests: d.focusArea,
  };
  const cloud = toHubSpotCloud(d.cloudEcosystem);

  if (cloud === "AWS" || cloud === "Azure") {
    const isAzure = cloud === "Azure";
    const invitations = d.focusArea
      .split(", ")
      .filter((option) => INVITATION_OPTIONS[cloud].includes(option));
    return {
      formId: isAzure
        ? process.env.HUBSPOT_AZURE_PARTNER_FORM_ID
        : process.env.HUBSPOT_AWS_PARTNER_FORM_ID,
      fields: [
        ...person,
        { name: "jobtitle", value: d.jobTitle },
        { name: isAzure ? "azure_division__org" : "aws_division", value: d.division },
        { name: "primary_office_location", value: d.officeLocation },
        { name: "city", value: d.city },
        { name: "state", value: d.state },
        { name: "country", value: d.country },
        { name: "i_want_to_receive_invitations_for", value: invitations.join(";") },
        {
          name: "how_did_you_hear_about_saasnova",
          value: REFERRAL_OPTIONS.includes(d.referralSource) ? d.referralSource : "Other",
        },
        { name: "message", value: d.message },
      ],
    };
  }

  if (cloud === "GCP") {
    const message = withDetails(d.message, details);
    return {
      formId: process.env.HUBSPOT_CONTACT_FORM_ID,
      fields: [
        ...person,
        // The live site sends "message", but the contact form's own message field is the second one.
        { name: "message", value: message },
        { name: CONTACT_MESSAGE_FIELD, value: message },
      ],
    };
  }

  return partnershipInquiryForm({ ...d, details });
}

export function careerForm(d: {
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  linkedinUrl: string;
  roleTitle: string;
  roleCode: string | null;
  whyRole: string;
  background: string;
}): HubSpotFormPayload {
  const code = d.roleCode?.trim();
  const role = (code && CAREER_ROLES.find((option) => option.includes(code))) || OPEN_APPLICATION;
  return {
    formId: process.env.HUBSPOT_CAREERS_FORM_ID,
    fields: [
      { name: "firstname", value: d.firstName },
      { name: "lastname", value: d.lastName },
      { name: "email", value: d.email },
      { name: "city", value: d.location },
      { name: "hs_linkedin_url", value: d.linkedinUrl },
      { name: "role", value: role },
      { name: "why_this_role", value: d.whyRole },
      {
        name: "relevant_background",
        // Jobs added later in the admin aren't in HubSpot's list yet, so keep their title here.
        value: withDetails(d.background, {
          "Applied for": role === OPEN_APPLICATION && d.roleTitle !== OPEN_APPLICATION ? d.roleTitle : "",
        }),
      },
    ],
  };
}
