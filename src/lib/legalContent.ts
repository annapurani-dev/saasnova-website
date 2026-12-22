export type LegalListItem = string | { term: string; text: string };

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "list"; label?: string; items: LegalListItem[] }
  | { type: "note"; text: string };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
};

export type LegalDocument = {
  slug: "privacy" | "terms";
  href: string;
  title: string;
  metaDescription: string;
  lastUpdated: string;
  intro: string;
  highlights: string[];
  sections: LegalSection[];
  contactPrompt: string;
};

export const LEGAL_CONTACT_EMAIL = "operations@saasnova.ai";

export const PRIVACY_POLICY: LegalDocument = {
  slug: "privacy",
  href: "/privacy",
  title: "Privacy Policy",
  metaDescription:
    "How SaaSNova collects, uses, protects, and shares information from clients, partners, and website visitors, and the rights available to you.",
  lastUpdated: "March 2026",
  intro:
    "SaaSNova (“we,” “our,” or “us”) is committed to protecting your privacy and maintaining the trust of our clients, partners, and website visitors. This Privacy Policy explains what information we collect, how we use it, how we protect it, and the rights available to you under applicable privacy laws. By using saasnova.ai, you agree to the practices described in this policy.",
  highlights: [
    "We never sell or rent your personal information.",
    "We never store cloud credentials or access keys.",
    "Data requests go straight to our operations team.",
  ],
  sections: [
    {
      id: "information-we-collect",
      title: "Information We Collect",
      blocks: [
        {
          type: "p",
          text: "We collect information to operate effectively, deliver our services, and improve your experience.",
        },
        {
          type: "list",
          label: "Information you provide directly",
          items: [
            "Name, email address, company, and role",
            "Information submitted through contact forms, downloads, or Calendly bookings",
            "Details shared during consultations or service engagements",
          ],
        },
        {
          type: "list",
          label: "Information collected automatically",
          items: [
            "IP address, browser type, device information",
            "Website usage data and analytics",
            "Cookies and similar tracking technologies",
          ],
        },
        {
          type: "list",
          label: "Information provided during client engagements",
          items: [
            "Cloud marketplace details (AWS, Azure, GCP)",
            "Program identifiers or partner‑related information voluntarily shared",
            "GTM, sales, or operational data provided for advisory purposes",
          ],
        },
        {
          type: "note",
          text: "We do not collect or store sensitive credentials, access keys, or confidential system information.",
        },
      ],
    },
    {
      id: "how-we-use-information",
      title: "How We Use Your Information",
      blocks: [
        {
          type: "list",
          label: "We use the information we collect to",
          items: [
            "Respond to inquiries and schedule consultations",
            "Deliver and improve our services",
            "Personalize website experience and analyze performance",
            "Send newsletters, updates, or GTM insights (with opt‑out options)",
            "Support cloud marketplace and partner‑related advisory work",
            "Comply with legal, regulatory, or security requirements",
          ],
        },
        { type: "note", text: "We do not sell or rent your personal information." },
      ],
    },
    {
      id: "legal-basis",
      title: "Legal Basis for Processing",
      blocks: [
        {
          type: "p",
          text: "Where required by law (GDPR and global compliance), we process personal information under the following legal bases:",
        },
        {
          type: "list",
          items: [
            { term: "Consent", text: "when you submit forms or opt into communications" },
            { term: "Contract performance", text: "when delivering paid or contracted services" },
            {
              term: "Legitimate interest",
              text: "for business operations, analytics, and service improvement",
            },
            { term: "Legal obligation", text: "when required to comply with applicable laws" },
          ],
        },
      ],
    },
    {
      id: "how-we-protect-information",
      title: "How We Protect Your Information",
      blocks: [
        {
          type: "list",
          label: "We use administrative, technical, and physical safeguards to protect your data, including",
          items: [
            "Secure data storage and encrypted communication where applicable",
            "Limited access to authorized team members",
            "Vendor and tool selection aligned with modern security practices",
          ],
        },
        {
          type: "p",
          text: "No method of transmission or storage is completely secure, but we take reasonable steps to protect your information.",
        },
      ],
    },
    {
      id: "how-we-share-information",
      title: "How We Share Information",
      blocks: [
        {
          type: "list",
          label: "We may share information with",
          items: [
            "Service providers such as Calendly, CRM platforms, analytics tools, and email systems",
            "Cloud partners (AWS, Azure, GCP) only when explicitly authorized by the client",
            "Legal authorities when required to comply with applicable laws",
          ],
        },
        {
          type: "note",
          text: "We do not share information with third parties for advertising or resale.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies and Tracking Technologies",
      blocks: [
        {
          type: "list",
          label: "We use cookies and similar technologies to",
          items: [
            "Understand website traffic and user behavior",
            "Improve performance and user experience",
            "Support analytics and functional features",
          ],
        },
        {
          type: "p",
          text: "You may disable cookies through your browser settings, though some features may not function as intended.",
        },
      ],
    },
    {
      id: "data-retention",
      title: "Data Retention",
      blocks: [
        {
          type: "p",
          text: "We retain personal information only for as long as necessary to provide services, fulfill the purposes described in this policy, or meet legal, accounting, or reporting requirements.",
        },
        {
          type: "p",
          text: "Client‑provided engagement data is deleted upon request or at the conclusion of the engagement unless otherwise agreed.",
        },
      ],
    },
    {
      id: "international-transfers",
      title: "International Data Transfers",
      blocks: [
        {
          type: "p",
          text: "If you access our website or engage with us from outside the United States, your information may be transferred to and processed in the United States. We use appropriate safeguards when required by law.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Your Rights",
      blocks: [
        {
          type: "list",
          label: "Depending on your location, you may have the right to",
          items: [
            "Access the personal information we hold about you",
            "Request corrections or updates",
            "Request deletion of your information",
            "Opt out of marketing communications",
            "Request details about how your data is used",
            "Request data portability",
          ],
        },
        {
          type: "p",
          text: `To exercise these rights, contact us at ${LEGAL_CONTACT_EMAIL}.`,
        },
      ],
    },
    {
      id: "cloud-marketplace-disclosures",
      title: "Cloud Marketplace and Partner Disclosures",
      blocks: [
        {
          type: "p",
          text: "SaaSNova provides advisory services related to AWS, Azure, and Google Cloud. We do not represent or act on behalf of any cloud provider. Any marketplace or partner information shared with us is treated as confidential and used solely for the purpose of delivering advisory services.",
        },
        {
          type: "note",
          text: "We do not store or retain cloud credentials, access keys, or sensitive operational data.",
        },
      ],
    },
    {
      id: "third-party-links",
      title: "Third‑Party Links",
      blocks: [
        {
          type: "p",
          text: "Our website may contain links to external websites. We are not responsible for the content, privacy practices, or security of those sites.",
        },
      ],
    },
    {
      id: "childrens-privacy",
      title: "Children’s Privacy",
      blocks: [
        {
          type: "p",
          text: "Our website and services are not intended for individuals under the age of 18. We do not knowingly collect information from children.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to This Policy",
      blocks: [
        {
          type: "p",
          text: "We may update this Privacy Policy from time to time. The “Last updated” date reflects the most recent version. Continued use of the website indicates acceptance of any changes.",
        },
      ],
    },
  ],
  contactPrompt:
    "For questions about this Privacy Policy or how your information is handled, reach out to our operations team.",
};

export const TERMS_OF_USE: LegalDocument = {
  slug: "terms",
  href: "/terms",
  title: "Terms of Use",
  metaDescription:
    "The terms that govern your access to and use of saasnova.ai and any content, materials, or services provided by SaaSNova.",
  lastUpdated: "March 2026",
  intro:
    "These Terms of Use (“Terms”) govern your access to and use of saasnova.ai (the “Website”) and any content, materials, or services provided by SaaSNova (“we,” “our,” or “us”). By accessing or using the Website, you agree to these Terms. If you do not agree, you must discontinue use immediately.",
  highlights: [
    "Website content is for general information, not a guarantee of outcomes.",
    "SaaSNova is independent of AWS, Microsoft Azure, and Google Cloud.",
    "Client engagements are governed by a separate written agreement.",
  ],
  sections: [
    {
      id: "use-of-the-website",
      title: "Use of the Website",
      blocks: [
        {
          type: "p",
          text: "The Website and its content are provided for informational purposes related to SaaS go‑to‑market strategy, cloud marketplace enablement, and multi‑cloud advisory services. You may use the Website only in compliance with these Terms and all applicable laws.",
        },
        {
          type: "list",
          label: "You agree not to",
          items: [
            "Use the Website for unlawful, harmful, or disruptive purposes",
            "Interfere with the Website’s functionality, security, or availability",
            "Copy, scrape, or extract content for commercial use without written permission",
            "Train AI models or automated systems on SaaSNova content",
            "Misrepresent your identity or affiliation with SaaSNova",
          ],
        },
        { type: "p", text: "We may suspend or terminate access for any violation of these Terms." },
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual Property",
      blocks: [
        {
          type: "p",
          text: "All content on the Website, including text, frameworks, methodologies, diagrams, models, branding, and materials, is the exclusive property of SaaSNova and is protected by copyright, trademark, and other intellectual property laws.",
        },
        {
          type: "list",
          label: "You may not",
          items: [
            "Reproduce, distribute, or modify any content",
            "Use SaaSNova’s brand, trademarks, or proprietary frameworks without written consent",
            "Create derivative works based on Website content",
            "Use Website content in competing services or advisory offerings",
          ],
        },
        { type: "note", text: "Unauthorized use may result in legal action." },
      ],
    },
    {
      id: "no-professional-guarantees",
      title: "No Professional Guarantees",
      blocks: [
        {
          type: "p",
          text: "The Website provides general information related to SaaS GTM strategy, cloud marketplace programs, and multi‑cloud operations. All content is provided “as is” without warranties of any kind.",
        },
        {
          type: "list",
          label: "We do not guarantee",
          items: [
            "Acceptance into AWS, Azure, or GCP partner programs",
            "Marketplace listing approvals",
            "Co‑sell eligibility or funding outcomes",
            "Revenue results or business performance",
          ],
        },
        { type: "p", text: "Any decisions made based on Website content are at your own risk." },
      ],
    },
    {
      id: "independence-from-cloud-providers",
      title: "Independence from Cloud Providers",
      blocks: [
        {
          type: "p",
          text: "SaaSNova is an independent advisory firm. We do not represent, endorse, or act on behalf of AWS, Microsoft Azure, Google Cloud, or any other cloud provider.",
        },
        {
          type: "list",
          label: "You acknowledge that",
          items: [
            "Cloud provider rules, programs, and requirements may change at any time",
            "SaaSNova is not responsible for third‑party decisions, approvals, or platform availability",
            "Any links to external sites are provided for convenience only",
          ],
        },
        {
          type: "p",
          text: "We are not responsible for the content, policies, or security of third‑party websites.",
        },
      ],
    },
    {
      id: "client-engagements",
      title: "Client Engagements and Confidentiality",
      blocks: [
        {
          type: "p",
          text: "If you engage SaaSNova for advisory services, the terms of that engagement will be governed by a separate written agreement. Nothing on this Website constitutes a proposal, guarantee, or binding commitment.",
        },
        {
          type: "note",
          text: "We treat all client information as confidential and do not store or retain cloud credentials, access keys, or sensitive operational data.",
        },
      ],
    },
    {
      id: "limitation-of-liability",
      title: "Limitation of Liability",
      blocks: [
        {
          type: "list",
          label:
            "To the fullest extent permitted by law, SaaSNova is not liable for any direct, indirect, incidental, consequential, or special damages arising from",
          items: [
            "Use or inability to use the Website",
            "Reliance on Website content",
            "Errors, omissions, or interruptions",
            "Third‑party actions or decisions",
            "Security breaches beyond our reasonable control",
          ],
        },
        {
          type: "p",
          text: "Your sole remedy for dissatisfaction with the Website is to discontinue use.",
        },
      ],
    },
    {
      id: "disclaimer-of-warranties",
      title: "Disclaimer of Warranties",
      blocks: [
        {
          type: "p",
          text: "The Website is provided on an “as is” and “as available” basis. We disclaim all warranties, express or implied, including warranties of accuracy, reliability, merchantability, fitness for a particular purpose, and non‑infringement.",
        },
        {
          type: "p",
          text: "We do not warrant that the Website will be uninterrupted or error‑free, that content will always be current or complete, or that defects will be corrected.",
        },
      ],
    },
    {
      id: "indemnification",
      title: "Indemnification",
      blocks: [
        {
          type: "p",
          text: "You agree to indemnify and hold SaaSNova harmless from any claims, losses, liabilities, damages, or expenses arising from your use of the Website or violation of these Terms.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to the Terms",
      blocks: [
        {
          type: "p",
          text: "We may update these Terms at any time. The “Last updated” date reflects the most recent version. Continued use of the Website constitutes acceptance of the updated Terms.",
        },
      ],
    },
    {
      id: "governing-law",
      title: "Governing Law",
      blocks: [
        {
          type: "p",
          text: "These Terms are governed by the laws of the State of Washington, without regard to conflict‑of‑law principles. Any disputes must be resolved in state or federal courts located in Washington.",
        },
      ],
    },
    {
      id: "severability",
      title: "Severability",
      blocks: [
        {
          type: "p",
          text: "If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions will remain in full force and effect.",
        },
      ],
    },
  ],
  contactPrompt: "For questions about these Terms, reach out to our operations team.",
};

export const LEGAL_DOCUMENTS = [PRIVACY_POLICY, TERMS_OF_USE];
