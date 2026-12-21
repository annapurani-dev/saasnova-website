import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import {
  INITIAL_PAGES_CONTENT,
  INITIAL_MEDIA_ASSETS,
  INITIAL_CALENDLY_BOOKINGS,
  INITIAL_LEADS,
  INITIAL_TICKETS,
  INITIAL_SUBSCRIBERS,
  INITIAL_PARTNERS,
  INITIAL_AUDIT_LOGS,
  DEFAULT_ANNOUNCEMENT_STRIP,
  DEFAULT_GLOBAL_HEADER,
  DEFAULT_GLOBAL_FOOTER,
  DEFAULT_RESOURCE_SPOTLIGHT,
} from "../src/lib/adminData";
import {
  BLOG_POSTS,
  SHOW_EPISODES,
  CASE_STUDIES,
  WEBINARS,
  EVENTS,
  NEWS_ITEMS,
} from "../src/components/resources/resourcesData";
import { FULL_BLOG_ARTICLES } from "../src/components/resources/blogFullArticles";
import {
  OPEN_ROLES,
  OPERATOR_PILLARS,
  CAREERS_QUOTE,
} from "../src/components/careers/careersData";
import {
  PARTNERS_LIST,
  PARTNER_CATEGORIES,
} from "../src/components/partners/partnersData";

const CLIENT_LOGO_ASSETS = [
  { id: "media-client-newrelic", name: "New Relic", src: "/newrelic.svg" },
  { id: "media-client-druva", name: "Druva", src: "/Druva_Logo_tagline_Color.svg" },
  { id: "media-client-freshworks", name: "Freshworks", src: "/freshworks-logo-png.png" },
  { id: "media-client-postman", name: "Postman", src: "/postman.svg" },
  { id: "media-client-hashicorp", name: "HashiCorp", src: "/hashicorp-ar21.svg" },
  { id: "media-client-arcticwolf", name: "Arctic Wolf", src: "/arcticwolf.png" },
  { id: "media-client-clickhouse", name: "ClickHouse", src: "/clickhouse-1.svg" },
  { id: "media-client-zoominfo", name: "ZoomInfo", src: "/zoominfo.svg" },
  { id: "media-client-safe", name: "Safe", src: "/safe.svg" },
  { id: "media-client-denodo", name: "Denodo", src: "/denodo.svg" },
  { id: "media-client-jamf", name: "Jamf", src: "/jamf.png" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seedGlobalConfigs() {
  const configs: { key: string; configData: unknown }[] = [
    { key: "announcement_strip", configData: DEFAULT_ANNOUNCEMENT_STRIP },
    { key: "global_header", configData: DEFAULT_GLOBAL_HEADER },
    { key: "global_footer", configData: DEFAULT_GLOBAL_FOOTER },
    { key: "resource_spotlight", configData: DEFAULT_RESOURCE_SPOTLIGHT },
    {
      key: "partners_registry",
      configData: {
        categories: PARTNER_CATEGORIES,
        dossiers: PARTNERS_LIST,
      },
    },
    {
      key: "careers_config",
      configData: {
        pillars: OPERATOR_PILLARS,
        quote: CAREERS_QUOTE,
      },
    },
    {
      key: "final_cta",
      configData: {
        headline: "Ready to turn your listing into pipeline?",
        subtitle:
          "Book a 30-minute discovery call. Jen reviews every submission personally and responds within 24 hours.",
        primaryCtaText: "Book a 30-min Strategy Session",
        primaryCtaLink:
          "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws",
        secondaryCtaText: "Send a Message",
        secondaryCtaLink:
          "mailto:jen@saasnova.ai?subject=Cloud%20GTM%20Discovery%20Call",
        email: "jen@saasnova.ai",
        phone: "+1 (201) 755-5369",
      },
    },
    {
      key: "home_execution_engine",
      configData: {
        headline: "Your listing is live. Here is where we step in to drive revenue.",
        subtitle:
          "Getting listed is only the starting line. Tools give you forms and consultancies hand off slides, but listings sit dormant without execution. SaaSNova embeds as dedicated operators in your team to run partner portals, co-sell with cloud sales reps, and close enterprise private offers.",
        authorName: "Jen Dawson",
        authorRole: "Founder & CEO, SaaSNova",
        authorAvatar: "/images/jen-dp.jpg",
        stage1: {
          eyebrow: "STAGE 01",
          title: "Your Software",
          description:
            "You built an enterprise-ready product. The technology is battle-tested, but hyperscaler marketplace buyers require a specialized procurement path.",
        },
        stage2: {
          eyebrow: "STAGE 02",
          badge: "Where listings stall",
          title: "Listed on Cloud Marketplace",
          description:
            "Live on AWS, Azure, or GCP. But zero inbound pipeline happens automatically. Without active co-sell and private offers, listings sit dormant.",
        },
        stage3: {
          badge: "WHERE SAASNOVA EMBEDS",
          tagline: "We operate every step",
          workstreams: [
            {
              num: "01",
              title: "We Handle Portals & Paperwork",
              chip: "Zero Dev Bandwidth",
              description:
                "Zero developer homework. We set up taxonomy, complete portal verification, and ensure your listing is 100% transacting-ready.",
            },
            {
              num: "02",
              title: "We Connect With Cloud Sales Reps",
              chip: "Weekly ACE Sync",
              description:
                "We register deals weekly in ACE and Partner Center, reach out directly to cloud account reps, and get them pitching your solution.",
            },
            {
              num: "03",
              title: "We Close Custom Enterprise Deals",
              chip: "EDP / MACC Drawdown",
              description:
                "We package Custom Private Offers (CPPOs) so enterprise buyers purchase using their pre-committed cloud spend commitments.",
            },
          ],
        },
        stage4: {
          eyebrow: "STAGE 04 · THE OUTCOME",
          title: "Predictable Revenue & Claimed MDF",
          description:
            "Active co-sell pipeline, signed enterprise private offers, and claimed hyperscaler co-sell grant funding.",
          pills: ["Enterprise Deals", "Co-Sell Pipeline", "Claimed MDF"],
        },
      },
    },
    {
      key: "home_storefront",
      configData: {
        headline: "Pioneering Cloud GTM with AWS Marketplace Storefront.",
        description:
          "As an official launch partner for AWS Marketplace Storefront, SaaSNova helped pioneer branded seller experiences, bringing operator-level cloud GTM and streamlined discovery to global technology companies.",
        bulletins: [
          {
            num: "01",
            title: "Branded Seller Architecture",
            description:
              "Unified, enterprise-grade storefronts built for high-velocity buyer discovery.",
          },
          {
            num: "02",
            title: "ISV Ecosystem Enablement",
            description:
              "Streamlined taxonomy, Day-1 AWS listing readiness, and enterprise onboarding.",
          },
          {
            num: "03",
            title: "Real-World Cloud Co-Selling",
            description:
              "Accelerated Private Offers, CPPO workflows, and direct AWS field sales alignment.",
          },
        ],
        quoteLogo: "/aws-logo.png",
        quoteText:
          "We're excited to have SaaSNova as a launch partner for AWS Marketplace Storefront. Their hands-on experience supporting ISVs and channel partners, combined with their ability to operationalize cloud GTM motions, makes them a strong partner for helping organizations adopt Storefront quickly and effectively.",
        quoteAuthor: "Hussein Khazaal",
        quoteRole: "Sr. Manager of Product, AWS Marketplace Storefront",
        quoteInitials: "HK",
        primaryCtaText: "Explore Storefront Solution",
        primaryCtaLink: "/solutions/storefront",
        secondaryCtaText: "Book Strategy Session",
        secondaryCtaLink:
          "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws",
      },
    },
    {
      key: "home_solutions_hub",
      configData: {
        headline: "Find the program for where your listing is stuck.",
        subtitle:
          "Getting listed, stuck without co-sell, or need ongoing GTM support. Pick your challenge and see the program built for it.",
        categories: [
          {
            id: "programs",
            title: "Programs",
            problemPrompt: "Struggling to scale your GTM growth?",
            calloutText: "For this — check our Programs",
            iconName: "Rocket",
            themeColor: "#FA0F9C",
            themeBg: "bg-pink-50/60",
            themeBorder: "border-pink-300",
            activeCardBg: "bg-pink-50/40",
            activeCardBorder: "border-[#FA0F9C]",
            pillBg: "bg-pink-100 text-[#FA0F9C]",
            pillText: "text-[#FA0F9C]",
            btnBg: "bg-[#FA0F9C]",
            btnHover: "hover:bg-[#D80D85]",
            challenges: [
              {
                id: "ignite",
                problemPrompt:
                  "Need a live transacting listing in 30 days without dev drag?",
                resolutionText: "Resolved by: Ignite Marketplace Activation",
                solutionName: "Ignite Marketplace Activation Program",
                solutionDescription:
                  "A turnkey 30-day program to launch your cloud marketplace listing with zero developer drag, pre-configured CPPO pricing rails, and 100% co-sell compliance.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Accelerate revenue growth",
                    detail: "Live transacting listing in 30 days flat",
                  },
                  {
                    iconName: "Target",
                    label: "Enter new buyer markets",
                    detail: "Pre-configured CPPO private offer rails",
                  },
                  {
                    iconName: "Zap",
                    label: "Zero developer homework",
                    detail: "Full portal verification & compliance handled",
                  },
                ],
                ctaText: "Explore Ignite Program",
                href: "/solutions/growth-programs#ignite",
              },
              {
                id: "supernova",
                problemPrompt:
                  "Live on cloud, but need active pipeline, reps & $300K+ in MDF grants?",
                resolutionText: "Resolved by: SuperNova Co-Sell Flagship",
                solutionName: "SuperNova Co-Sell Flagship Program",
                solutionDescription:
                  "We embed directly inside your GTM team as fractional operators to register ACE deals with regional cloud reps and capture up to $300K+ in hyperscaler MDF grants.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Weekly ACE deal flow",
                    detail: "Direct deal registrations with cloud reps",
                  },
                  {
                    iconName: "Target",
                    label: "Unlock $300K+ in MDF",
                    detail: "Hyperscaler-funded cash marketing grants",
                  },
                  {
                    iconName: "Zap",
                    label: "Field battlecard kit",
                    detail: "Customer-ready decks cloud sellers pitch",
                  },
                ],
                ctaText: "Explore SuperNova Flagship",
                href: "/solutions/growth-programs#supernova",
              },
              {
                id: "novax",
                problemPrompt:
                  "Scaling on one cloud, need multi-cloud parity across AWS, Azure, GCP?",
                resolutionText: "Resolved by: NovaX Multi-Cloud Global Scale",
                solutionName: "NovaX Multi-Cloud Global Scale Program",
                solutionDescription:
                  "Scale enterprise deals simultaneously across AWS, Microsoft Azure, and GCP while tapping into enterprise EDP and MACC commit drawdown budgets.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Unified 3-cloud engine",
                    detail: "Simultaneous field motions across all 3 clouds",
                  },
                  {
                    iconName: "Target",
                    label: "Commit drawdowns (EDP)",
                    detail: "Tap into enterprise EDP & MACC budgets",
                  },
                  {
                    iconName: "Zap",
                    label: "Top-tier GSI alliances",
                    detail: "Joint pipeline with System Integrators",
                  },
                ],
                ctaText: "Explore NovaX Multi-Cloud",
                href: "/solutions/growth-programs#novax",
              },
            ],
          },
          {
            id: "services",
            title: "Services",
            problemPrompt: "Missing the expertise to execute?",
            calloutText: "For this — check our Services",
            iconName: "Briefcase",
            themeColor: "#008BF8",
            themeBg: "bg-sky-50/60",
            themeBorder: "border-sky-300",
            activeCardBg: "bg-sky-50/40",
            activeCardBorder: "border-[#008BF8]",
            pillBg: "bg-sky-100 text-[#008BF8]",
            pillText: "text-[#008BF8]",
            btnBg: "bg-[#008BF8]",
            btnHover: "hover:bg-[#0070D4]",
            challenges: [
              {
                id: "pdmaas",
                problemPrompt:
                  "Our internal AEs don't know how to navigate cloud reps or ACE portals?",
                resolutionText: "Resolved by: Partner Development Manager (PDM)",
                solutionName: "Partner Development Manager as a Service (PDM)",
                solutionDescription:
                  "Embed an ex-hyperscaler partner development manager directly into your team to qualify opportunities, navigate cloud reps, and accelerate co-sell velocity.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "3x Co-sell deal velocity",
                    detail: "Lead qualification & weekly pipeline syncs",
                  },
                  {
                    iconName: "Target",
                    label: "Direct cloud rep alignment",
                    detail: "Active syncs with regional account sellers",
                  },
                  {
                    iconName: "Zap",
                    label: "Zero AE admin drag",
                    detail: "We handle ACE admin so your AEs just sell",
                  },
                ],
                ctaText: "Explore PDM Service",
                href: "/solutions/fractional-operators#pdmaas",
              },
              {
                id: "pmmaas",
                problemPrompt:
                  "Cloud sales reps don't pitch us because we lack joint narrative battlecards?",
                resolutionText: "Resolved by: Partner Marketing Manager (PMM)",
                solutionName: "Partner Marketing Manager as a Service (PMM)",
                solutionDescription:
                  "Hyperscaler reps ignore generic decks. We craft cloud-native narrative battlecards and win approved cash marketing grants that drive inbound pipeline.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Seller battlecards",
                    detail: "High-impact 1-pagers with trigger criteria",
                  },
                  {
                    iconName: "Target",
                    label: "Funded cash MDF grants",
                    detail: "Approved hyperscaler grant awards won",
                  },
                  {
                    iconName: "Zap",
                    label: "Joint event packages",
                    detail: "Cloud-sponsored co-marketing campaigns",
                  },
                ],
                ctaText: "Explore PMM Service",
                href: "/solutions/fractional-operators#pmmaas",
              },
              {
                id: "palaas",
                problemPrompt:
                  "Need executive boardroom leadership for cloud QBRs & strategic GSI alliances?",
                resolutionText: "Resolved by: Partner Alliance Leader (PAL)",
                solutionName: "Partner Alliance Leader as a Service (PAL)",
                solutionDescription:
                  "Senior executive boardroom leadership to author and lead cloud QBRs, negotiate Premier partner tier upgrades, and formalize strategic GSI alliances.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Premier tier progression",
                    detail: "Roadmap to top differentiated partner status",
                  },
                  {
                    iconName: "Target",
                    label: "Executive cloud QBRs",
                    detail: "Author & lead reviews with cloud GMs",
                  },
                  {
                    iconName: "Zap",
                    label: "GSI practice alignment",
                    detail: "Build joint pipeline with top consultancies",
                  },
                ],
                ctaText: "Explore PAL Service",
                href: "/solutions/fractional-operators#palaas",
              },
            ],
          },
          {
            id: "ops",
            title: "GTM & Ops",
            problemPrompt: "Need better GTM infrastructure?",
            calloutText: "For this — check our GTM & Ops",
            iconName: "Settings",
            themeColor: "#10B981",
            themeBg: "bg-emerald-50/60",
            themeBorder: "border-emerald-300",
            activeCardBg: "bg-emerald-50/40",
            activeCardBorder: "border-[#10B981]",
            pillBg: "bg-emerald-100 text-emerald-800",
            pillText: "text-emerald-700",
            btnBg: "bg-[#10B981]",
            btnHover: "hover:bg-[#059669]",
            challenges: [
              {
                id: "prmaas",
                problemPrompt:
                  "Losing revenue attribution & lack automated IaC/Terraform tagging?",
                resolutionText: "Resolved by: Partner Revenue Measurement (PRM · Free)",
                solutionName: "Partner Revenue Measurement (PRM · Free)",
                solutionDescription:
                  "Prevent deal leakage permanently with architecture-aware tagging, native Terraform modules, and automated CRM-to-Cloud deal attribution.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "100% Attribution",
                    detail: "Zero deal leakage across all partner channels",
                  },
                  {
                    iconName: "Target",
                    label: "Turnkey IaC code",
                    detail: "Native Terraform, CDK & CloudFormation",
                  },
                  {
                    iconName: "Zap",
                    label: "100% Free engagement",
                    detail: "Complimentary setup to ensure compliance",
                  },
                ],
                ctaText: "Explore PRM Infrastructure",
                href: "/solutions/systems-ops#prmaas",
              },
              {
                id: "pcmaas",
                problemPrompt:
                  "AWS Partner Central unified console transition is breaking our IAM/SSO?",
                resolutionText: "Resolved by: Partner Central Migration (PCM · Free)",
                solutionName: "Partner Central Migration as a Service (PCM)",
                solutionDescription:
                  "Zero-disruption AWS Partner Central cutover with full IAM, SSO, and Entra ID permission mapping, eliminating duplicate registration risks.",
                pillars: [
                  {
                    iconName: "TrendingUp",
                    label: "Zero downtime for reps",
                    detail: "Seamless console cutover for all sales reps",
                  },
                  {
                    iconName: "Target",
                    label: "Permission parity",
                    detail: "Marketplace & Partner console alignment",
                  },
                  {
                    iconName: "Zap",
                    label: "100% Free runbooks",
                    detail: "Turnkey IAM & Entra ID configuration",
                  },
                ],
                ctaText: "Explore PCM Migration",
                href: "/solutions/systems-ops#pcmaas",
              },
            ],
          },
        ],
      },
    },
    {
      key: "home_testimonials",
      configData: [
        {
          id: "arcticwolf",
          company: "Arctic Wolf Networks",
          shortName: "Arctic Wolf",
          logoSrc: "/arcticwolf.png",
          testimonials: [
            {
              id: "megan-flanagan",
              name: "Megan Flanagan",
              role: "VP Marketing, Arctic Wolf Networks",
              initials: "MF",
              quote:
                "The structure of the pilot program exceeded all expectations. The data-driven full funnel planning model challenged us to think in ways we haven't thought of before.",
            },
            {
              id: "odin-olson",
              name: "Odin Olson",
              role: "VP Partnerships & Alliances, Arctic Wolf Networks",
              initials: "OO",
              quote:
                "It was great to hear what has been done well with an AWS best ISV. The co-sell scoring discussion was eye-opening to us.",
            },
          ],
        },
        {
          id: "aws",
          company: "Amazon Web Services (AWS)",
          shortName: "AWS",
          logoSrc: "/aws-logo.png",
          testimonials: [
            {
              name: "Gunjan Ramketa",
              role: "Partner Development Manager, AWS",
              initials: "GR",
              quote:
                "Jen’s GTM architecture elevated Dataminr’s entire AWS motion. The structure and discipline she brought created the kind of alignment and seller confidence we rarely see from ISVs.",
            },
            {
              name: "John McElhone",
              role: "Partner Development Manager, AWS",
              initials: "JM",
              quote:
                "Jen's GTM architecture fundamentally changed how Arctic Wolf engaged with AWS. The structure, clarity, and discipline she brought created a level of alignment we rarely see with security partners.",
            },
            {
              name: "Megha Malhotra",
              role: "AWS Technical Manager",
              initials: "MM",
              quote:
                "SaaSNova delivers the kind of GTM and partnership content the industry actually needs, practical, insightful, and grounded in real operator experience. Jen has built something truly differentiated for the cloud and SaaS ecosystem.",
            },
          ],
        },
        {
          id: "safe",
          company: "SAFE Security",
          shortName: "SAFE Security",
          logoSrc: "/safe.svg",
          testimonials: [
            {
              name: "Nicola Sanna",
              role: "President, SAFE Security",
              initials: "NS",
              quote:
                "SaaSNova was instrumental in accelerating SAFE’s AWS Marketplace strategy. They helped us compress months of internal effort into weeks, sharpen our enterprise positioning, and launch TPRM with a procurement-ready workflow.",
            },
            {
              name: "Michael Nagao",
              role: "SVP Worldwide Channel, SAFE Security",
              initials: "MN",
              quote:
                "SaaSNova helped us move through AWS programs, Marketplace requirements, and internal alignment in a fraction of the time it normally takes, compressing months of work into weeks.",
            },
            {
              name: "Jagdish Upadhyay",
              role: "VP of Marketing, SAFE Security",
              initials: "JU",
              quote:
                "The joint AWS partnership page is a critical proof point for SAFE, and Jen’s wireframe was thorough, thoughtfully structured, and partner-ready from day one.",
            },
            {
              name: "Gary Cronk",
              role: "Director, Strategic Partners, SAFE Security",
              initials: "GC",
              quote:
                "SaaSNova isn't a platform, they're the operator behind our AWS Marketplace success. They bring the GTM clarity, commercial alignment, and end-to-end ownership that no tool can provide.",
            },
          ],
        },
        {
          id: "saasify",
          company: "SaaSify",
          shortName: "SaaSify",
          logoSrc: "/images/saasify-logo.png",
          testimonials: [
            {
              name: "Manesh Raveendran",
              role: "CEO & Founder, SaaSify",
              initials: "MR",
              quote:
                "A listing creates visibility. Automation and GTM precision create momentum. SaaSNova brings the GTM activation layer to turn cloud visibility into real cloud momentum.",
            },
            {
              name: "Kevin Flitcroft",
              role: "Head of Sales, SaaSify",
              initials: "KF",
              quote:
                "Winning on AWS, Azure, and GCP takes more than just getting listed. The partners that are actually building pipeline are the ones who've figured out how to align their story with what sellers care about inside those clouds. That's the GTM layer most partners are missing, and exactly what SaaSNova helps unlock and why we are so excited about this partnership.",
            },
          ],
        },
        {
          id: "freshworks",
          company: "Freshworks",
          shortName: "Freshworks",
          logoSrc: "/freshworks-logo-png.png",
          testimonials: [
            {
              name: "Abhishek GP",
              role: "VP of Growth at Atlan (former Head of Growth at Freshworks)",
              initials: "AG",
              quote:
                "Jen is one of the most dynamic and driven leaders I’ve worked with Freshworks. She built the alignment and relationships needed to secure a three-year strategic collaboration with AWS and set the foundation for a scalable co-sell motion. She consistently turns challenges into opportunities.",
            },
          ],
        },
        {
          id: "penta",
          company: "Penta Security",
          shortName: "Penta Security",
          logoSrc: "/pentasecurity.svg",
          testimonials: [
            {
              name: "Jay Park",
              role: "E-Biz Group Lead, Penta Security",
              initials: "JP",
              quote:
                "The AWS AI Software Competency had been on our roadmap for months. SaaSNova owned the entire process and made it seamless, from technical assessment and architecture documentation to customer evidence and final approval. As our AWS go-to-market partner, they also helped us sharpen how we position Cloudbric’s AI capabilities within the AWS ecosystem. With the competency, Penta Security now has the AI Software Competency badge, up to $75K in MDF, and faster co-sell opportunities with AWS. SaaSNova didn’t just help us earn a competency. They positioned us to win on AWS.",
            },
          ],
        },
        {
          id: "simplesense",
          company: "Simplesense",
          shortName: "Simplesense",
          logoSrc: "/simplesense.svg",
          testimonials: [
            {
              name: "Eric Kanagy",
              role: "CEO, Simplesense",
              initials: "EK",
              quote:
                "For a small business with limited capacity, success with a large channel partner like AWS can be a challenge. SaaSNova has been a force multiplier in accelerating our AWS strategy, helping us launch more listings on AWS Marketplace, unlock over $40K in credits and funding, and bring clarity to how we engage AWS through their Ignite GTM program. Their guidance enabled us to move faster with clarity. I would recommend SaaSNova’s GTM services to any startup looking to accelerate their AWS strategy and implementation.",
            },
          ],
        },
        {
          id: "guarddog",
          company: "GuardDog.ai",
          shortName: "GuardDog.ai",
          logoSrc: "/guarddog.svg",
          testimonials: [
            {
              name: "Kelly Ryan",
              role: "Chief Commercial Officer, GuardDog",
              initials: "KR",
              quote:
                "SaaSNova helped us launch our first SaaS listing on AWS Marketplace in just one week, after nearly two years of trying to navigate the process on our own. Their expertise, clarity, and hands-on guidance made an otherwise complex transition to the new AWS Partner Central experience feel simple. SaaSNova didn’t just help us get listed; they helped us finally establish our presence on AWS and move our product to market with confidence.",
            },
          ],
        },
        {
          id: "pharmacoevidence",
          company: "Pharmacoevidence",
          shortName: "Pharmacoevidence",
          logoSrc: "/pharmocoevidence-logo.png",
          testimonials: [
            {
              name: "Rajdeep Kaur",
              role: "Associate Director & Lead, AI Sciences, Pharmacoevidence",
              initials: "RK",
              quote:
                "SaaSNova brought a level of clarity and execution we had never experienced before. Jen helped us navigate AWS Marketplace listings, modernize our architecture, and build a precise, end-to-end path toward the AWS GenAI Competency. What sets SaaSNova apart is the operator-led partnership, fast, structured, and relentlessly outcome-driven. They accelerated end-to-end cloud GTM and Marketplace execution that would have taken us months into just a few weeks, elevating Pharmacoevidence’s global credibility.",
            },
          ],
        },
        {
          id: "dataminr",
          company: "Dataminr",
          shortName: "Dataminr",
          logoSrc: "/images/dataminr-logo.png",
          testimonials: [
            {
              name: "Fraser Charles",
              role: "Senior Director, Partner Ecosystems, Dataminr",
              initials: "FC",
              quote:
                "The architecture gave Dataminr the credibility sellers and AWS senior leaders needed to lean in.",
            },
          ],
        },
        {
          id: "workspan",
          company: "WorkSpan",
          shortName: "WorkSpan",
          logoSrc: "/workspan.svg",
          testimonials: [
            {
              name: "Amit Sinha",
              role: "President, WorkSpan",
              initials: "AS",
              quote:
                "Jen is one of the most effective GTM operators I’ve worked with. Across Freshworks, Postman, and Workspan, she brought a level of clarity, structure, and execution discipline that consistently moved our AWS partner motions forward. She has a rare ability to turn complex, ambiguous GTM challenges into aligned, high-velocity execution. Her impact is immediate, repeatable, and deeply felt across every team she works with.",
            },
          ],
        },
        {
          id: "nexla",
          company: "Nexla",
          shortName: "Nexla",
          logoSrc: "/nexla.svg",
          testimonials: [
            {
              name: "Jayashree Rajan",
              role: "Chief Marketing Officer, Nexla",
              initials: "JR",
              quote:
                "SaaSNova didn't just clarify our AWS GTM motion, they exposed issues we didn't even know were blocking us. Their operator-level mastery of Marketplace, ACE, co-sell, and partner programs is unmatched.",
            },
          ],
        },
      ],
    },
    {
      key: "about_page_data",
      configData: {
        hero: {
          eyebrow: "About SaaSNova",
          title: "Execution, not advice.",
          subtitle:
            "SaaSNova embeds with B2B SaaS teams as hands-on operators for AWS Marketplace and cloud GTM. We run the partner portals, co-sell and private offers until your listing produces pipeline.",
        },
        journey: {
          headline: "The SaaSNova Story",
          subheadline: "Why execution, not advice, is the only thing that produces pipeline.",
          narrative:
            "SaaSNova was founded to bridge the gap between passive listing software and high-level consultancies. We embed directly with B2B SaaS teams as boots-on-the-ground operators across AWS, Azure, and Google Cloud.",
          stages: [
            {
              badge: "How It Started",
              title: "Hyperscaler Roots",
              body: "After years embedded in cloud ecosystems, building marketplace programs on AWS, managing ISV Accelerate motions, and developing the field relationships that drive momentum on Azure and GCP, Jen founded SaaSNova to fill a gap no platform or consultancy was filling:",
              highlight: "operator-led execution.",
            },
            {
              badge: "What We Do",
              title: "The Embedded Operating Model",
              body: "Platforms give ISVs listing infrastructure. Consultancies give ISVs frameworks. Neither drives field enablement, activates partner programs, or unlocks marketplace momentum. SaaSNova does all of it, directly, as an embedded operator with",
              highlight: "clear deliverables in every program period.",
            },
            {
              badge: "How We Are Now",
              title: "Global Operating Bench & 100+ ISVs",
              body: "Today, SaaSNova operates as a global bench of practitioners across the US, LATAM, MEA, and APAC. We embed directly with B2B SaaS teams to activate field relationships, drive marketplace momentum, and deliver",
              highlight: "board-ready pipeline evidence for 100+ enterprise software companies across AWS, Azure, and Google Cloud.",
            },
          ],
        },
        founder: {
          name: "Jen Dawson",
          role: "Founder & CEO, SaaSNova",
          byline: "Leading multi-cloud GTM operations across AWS, Azure, and Google Cloud",
          avatar: "/jen-dp-cutout.png",
          headline: "Meet Jen Dawson",
          subtitle: "A visionary leader driving SaaSNova's growth and impact",
          quote:
            "Every ISV I worked with faced the same pattern: listed on AWS, Azure, or GCP; submissions filed; cloud field teams unresponsive; and nothing visible about our work at the board level. I fell in love with this challenge.",
          experienceTitle: "Her Experience",
          experienceBody:
            "25+ years in cloud GTM · Former AWS Principal GTM Lead scaling 100+ marketplace ISVs",
          philosophyTitle: "Her Philosophy",
          philosophyBody:
            "Execution over advice · Hands-on field deliverables instead of theoretical slide decks",
        },
        team: {
          headline: "Meet the Team",
          subtitle:
            "No advisors. No theorists. Practitioners with deep hyperscaler roots, executing the GTM motions that drive attributable cloud revenue.",
          stars: [
            {
              id: "silas",
              name: "Silas",
              role: "CHIEF GROWTH OFFICER",
              bottomLine1: "GROWTH",
              bottomLine2: "LEAD",
              region: "Global Growth",
              shortTag: "GROWTH",
              initials: "S",
              badgeColor: "pink",
              bio: "Designs and runs co-sell and marketplace pipeline systems. Converts listings into qualified pipeline and revenue.",
            },
            {
              id: "jocelyn",
              name: "Jocelyn",
              role: "BUSINESS DEVELOPMENT MANAGER",
              bottomLine1: "BDM",
              bottomLine2: "LEAD",
              region: "Field Alliances",
              shortTag: "ALLIANCES",
              initials: "J",
              badgeColor: "sky",
              bio: "Activates ISVs hyperscaler field relationships. Drives partner engagement and meeting flow into pipeline.",
            },
            {
              id: "ram",
              name: "Ram",
              role: "GLOBAL PARTNER DEVELOPMENT MANAGER",
              bottomLine1: "GLOBAL",
              bottomLine2: "PDM",
              region: "Global PDM",
              shortTag: "GLOBAL",
              initials: "R",
              badgeColor: "pink",
              bio: "Leads global hyperscaler partner motions to accelerate co-sell pipeline, Marketplace adoption, and ISV revenue growth.",
            },
            {
              id: "gino",
              name: "Gino",
              role: "PARTNER PIPELINE EXECUTIVE (US)",
              bottomLine1: "PIPELINE",
              bottomLine2: "LEAD",
              region: "United States",
              shortTag: "US",
              initials: "G",
              badgeColor: "sky",
              bio: "Leads US partner pipeline, sourcing, qualifying, and closing ISV clients into our Marketplace GTM and resourcing services.",
            },
            {
              id: "avadhoot",
              name: "Avadhoot",
              role: "PARTNER PIPELINE EXECUTIVE (INDIA & SEA)",
              bottomLine1: "PIPELINE",
              bottomLine2: "LEAD",
              region: "India & South East Asia",
              shortTag: "INDIA & SEA",
              initials: "A",
              badgeColor: "pink",
              bio: "Leads India and South East Asia partner pipeline, sourcing, qualifying, and closing ISV clients into our Marketplace GTM and resourcing services.",
            },
            {
              id: "colleen",
              name: "Colleen",
              role: "PARTNER PIPELINE EXECUTIVE (LATAM)",
              bottomLine1: "PIPELINE",
              bottomLine2: "LEAD",
              region: "LATAM",
              shortTag: "LATAM",
              initials: "C",
              badgeColor: "sky",
              bio: "Leads LATAM partner pipeline, sourcing, qualifying, and closing ISV clients into our Marketplace GTM and resourcing services.",
            },
            {
              id: "megha",
              name: "Megha",
              role: "PARTNER PIPELINE EXECUTIVE (MEA REGION)",
              bottomLine1: "PIPELINE",
              bottomLine2: "LEAD",
              region: "MEA Region",
              shortTag: "MEA",
              initials: "M",
              badgeColor: "pink",
              bio: "Leads MEA Region partner pipeline, sourcing, qualifying, and closing ISV clients into our Marketplace GTM and resourcing services.",
            },
            {
              id: "jeni",
              name: "Jeni",
              role: "CLOUD MARKETPLACE OPERATIONS",
              bottomLine1: "MARKET",
              bottomLine2: "OPS",
              region: "Operations",
              shortTag: "OPS",
              initials: "J",
              badgeColor: "sky",
              bio: "Owns listing execution, submissions, and field coordination. Ensures marketplace readiness and operational throughput.",
            },
            {
              id: "krishna",
              name: "Krishna",
              role: "DIGITAL MARKETING MANAGER",
              bottomLine1: "DIGITAL",
              bottomLine2: "MKTG",
              region: "Demand & Content",
              shortTag: "MARKETING",
              initials: "K",
              badgeColor: "pink",
              bio: "Builds positioning and demand systems for marketplace GTM. Converts technical capability into pipeline-driving narratives.",
            },
            {
              id: "rohith",
              name: "Rohith",
              role: "VIDEO EDITOR & VIDEOGRAPHER",
              bottomLine1: "FIELD",
              bottomLine2: "MEDIA",
              region: "Field Media",
              shortTag: "MEDIA",
              initials: "R",
              badgeColor: "sky",
              bio: "Captures and produces GTM content from field activity. Converts execution into visual proof and distribution assets.",
            },
          ],
        },
        clients: {
          headline: "100+ ISVs Activated",
          subtitle:
            "Leading enterprise software companies across Security, Infrastructure, Data & AI, and SaaS executing their AWS, Azure, and Google Cloud co-sell with SaaSNova.",
          items: [
            { name: "Arctic Wolf", logoSrc: "/arcticwolf.png", logoClass: "h-12 sm:h-14 w-auto max-w-[170px] scale-110", domain: "Security" },
            { name: "BeyondTrust", logoSrc: "/beyondtrust.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[160px]", domain: "Security" },
            { name: "HashiCorp", logoSrc: "/hashicorp-ar21.svg", logoClass: "h-10 sm:h-12 w-auto max-w-[160px]", domain: "Infrastructure" },
            { name: "New Relic", logoSrc: "/newrelic.svg", logoClass: "h-11 sm:h-13 w-auto max-w-[165px]", domain: "Observability" },
            { name: "Postman", logoSrc: "/Postman--Streamline-Svg-Logos.svg", logoClass: "h-11 sm:h-13 w-auto max-w-[160px]", domain: "DevTools" },
            { name: "Druva", logoSrc: "/Druva_Logo_tagline_Color.svg", logoClass: "h-10 sm:h-12 w-auto max-w-[155px]", domain: "Cloud Data" },
            { name: "Fastly", logoSrc: "/Fastly--Streamline-Svg-Logos.svg", logoClass: "h-10 sm:h-12 w-auto max-w-[160px]", domain: "Edge Cloud" },
            { name: "ClickHouse", logoSrc: "/clickhouse-1.svg", logoClass: "h-10 sm:h-12 w-auto max-w-[160px]", domain: "Database" },
            { name: "Denodo", logoSrc: "/denodo.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[150px]", domain: "Data Integration" },
            { name: "Kore.ai", logoSrc: "/kore-ai-logo-png_seeklogo-504534.png", logoClass: "h-12 sm:h-14 w-auto max-w-[170px] scale-115", domain: "Enterprise AI" },
            { name: "Freshworks", logoSrc: "/freshworks-logo-png.png", logoClass: "h-11 sm:h-13 w-auto max-w-[160px]", domain: "Enterprise SaaS" },
            { name: "Jamf", logoSrc: "/jamf.png", logoClass: "h-9 sm:h-11 w-auto max-w-[145px]", domain: "Apple Management" },
            { name: "ZoomInfo", logoSrc: "/zoominfo.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[160px]", domain: "GTM Intelligence" },
            { name: "Veracode", logoSrc: "/veracode.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[165px]", domain: "AppSec" },
            { name: "Dataminr", logoSrc: "/images/dataminr-logo.png", logoClass: "h-10 sm:h-12 w-auto max-w-[160px]", domain: "Real-time AI" },
            { name: "LiveRamp", logoSrc: "/liveramp.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[160px]", domain: "Data Collaboration" },
            { name: "Contrast Security", logoSrc: "/contrast-security.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[170px]", domain: "Security" },
            { name: "AppViewX", logoSrc: "/appviewx.svg", logoClass: "h-10 sm:h-12 w-auto max-w-[165px]", domain: "Certificate Lifecycle" },
            { name: "Flywheel.io", logoSrc: "/flywheel.svg", logoClass: "h-9 sm:h-11 w-auto max-w-[165px]", domain: "Medical Imaging" },
          ],
          moreBadgeTitle: "+ 80 More",
          moreBadgeSubtitle: "ACROSS HYPERSCALERS",
          stats: [
            { value: "2,000+", label: "PSQLs Generated" },
            { value: "9X", label: "Validated ROI" },
            { value: "$300K+", label: "MDF Secured" },
            { value: "100%", label: "Operator-Executed" },
          ],
        },
        philosophy: {
          headline: "Ready to work with the team that executes?",
          quote:
            "We don't advise from the sidelines or hand over slide decks for your team to decipher. We embed directly as your operator on the field, taking ownership of cloud co-sell registration, reps, and board-level attributable revenue until the engine runs on its own.",
          authorName: "Jen Dawson",
          authorRole: "Founder & CEO, SaaSNova",
          authorAvatar: "/jen-dp.jpg",
          primaryCtaText: "Book a 30-min Strategy Session",
          primaryCtaLink:
            "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws",
          secondaryCtaText: "Send a Message",
          secondaryCtaLink:
            "mailto:jen@saasnova.ai?subject=Cloud%20GTM%20Discovery%20Call",
          email: "jen@saasnova.ai",
          phone: "+1 (201) 755-5369",
        },
      },
    },
    {
      key: "solutions_data",
      configData: {
        growthPrograms: {
          heroPills: [
            "Turnkey AWS, Azure & GCP Co-Sell Listings",
            "Embedded Fractional Alliance Practitioners",
            "Direct Hyperscaler Field Sales Attributions",
          ],
          programs: {
            ignite: {
              id: "ignite",
              name: "SaaSNova Ignite",
              tag: "1 MONTH SPRINT",
              tagColor: "bg-sky-50 text-[#008BF8] border-sky-200/80",
              duration: "1 Month · Activation Sprint",
              stageBadge: "Pre-Series A → Series A",
              briefDesc: "Marketplace fundamentals & portal readiness in 30 days flat.",
              problemPrompt: "Need a live transacting listing in 30 days without dev drag?",
              resolutionText: "Resolved by: Ignite Marketplace Activation",
              solutionName: "Ignite: Cloud Marketplace Activation",
              solutionDescription:
                "A focused 1-month execution sprint to establish Marketplace fundamentals, validate partner portal readiness, and activate early co-sell motions across AWS, Azure, and GCP with zero developer homework.",
              iconName: "Rocket",
              idealStageFit: {
                stage: "Pre-Series A → Series A",
                description:
                  "Most startup partners join cloud ecosystems completely unprepared. They have no cloud-aligned messaging, and no one has told them what programs like 'ISVA' or advanced partner tiers require. Ignite fixes exactly that - in 1 month.",
                bullets: [
                  "Pre-Series A → Series A funding stage",
                  "Unlisted, or Listed With No Pipeline",
                  "Ready to activate early co-sell motions",
                ],
              },
              executionScope: {
                headline: "Establish Marketplace fundamentals and activate cloud co-sell.",
                bullets: [
                  "Optimize Marketplace listing and validate partner portal readiness.",
                  "Develop foundational Better Together messaging for cloud field positioning.",
                  "Provide early co-sell activation guidance and initial pipeline support.",
                ],
              },
              outputsDeliverables: {
                headline: "Named deliverables completed during the 30-day sprint.",
                bullets: [
                  "Optimized Marketplace listing aligned to cloud best practices and hygiene review.",
                  "Cloud-aligned 'Better Together' 1-pager & rep-ready battlecard.",
                  "Ecosystem and Partner Portal readiness validation (AWS ACE, Azure Partner Center, GCP).",
                  "Pre-configured CPPO private offer pricing rails with seller banking verification.",
                ],
              },
              impactOutcomes: {
                headline: "Established Marketplace GTM foundation with zero dev drag.",
                metrics: [
                  { metric: "100%", label: "Marketplace Listing Compliance" },
                  { metric: "30 Days", label: "To Live Transacting Status" },
                  { metric: "Zero", label: "Developer Engineering Drag" },
                ],
                bullets: [
                  "Live transacting listing in 30 days flat (bypassing 6+ months of standard trial-and-error).",
                  "Rep-ready collateral showing how your software burns enterprise cloud commitments.",
                  "We handle portal banking, CPPO setup, and verification so your engineers stay focused on product.",
                ],
              },
            },
            supernova: {
              id: "supernova",
              name: "SaaSNova SuperNova",
              tag: "4 MONTHS · FLAGSHIP",
              tagColor: "bg-pink-50 text-[#FA0F9C] border-pink-200/80",
              duration: "4 Months · US Market Entry",
              stageBadge: "Series A → Series B",
              briefDesc: "US co-sell pipeline, distributor contracting & $300k+ MDF.",
              problemPrompt: "Live on cloud, but need active pipeline, reps & $300K+ in MDF grants?",
              resolutionText: "Resolved by: SuperNova Co-Sell Flagship",
              solutionName: "SuperNova: US Market Entry & Co-Sell Flagship",
              solutionDescription:
                "Our flagship 4-month program for APAC and EMEA ISVs entering the US market. We embed fractional alliance operators to register ACE deals with regional reps, activate distributors (Carahsoft, TD SYNNEX), and unlock $300K+ in MDF grants.",
              iconName: "Zap",
              idealStageFit: {
                stage: "Series A → Series B (Flagship Scope)",
                description:
                  "Designed for APAC and EMEA ISVs entering the US market to build cloud-attributed pipeline and prove US traction through hyperscaler channels.",
                bullets: [
                  "Series A → Series B venture-backed ISVs",
                  "Global ISVs penetrating the US market",
                  "Proving US traction through hyperscaler channels",
                ],
              },
              executionScope: {
                headline: "Break into the US market with a validated cloud pipeline.",
                bullets: [
                  "Navigate US regional channel partners and CPPO mechanisms.",
                  "Drive targeted field engagement with US-based hyperscaler sellers.",
                  "Build localized attribution models to secure a US foothold.",
                  "Embed fractional alliance practitioners directly into your team cadence.",
                ],
              },
              outputsDeliverables: {
                headline: "Verified co-sell deal flow and US distribution assets.",
                bullets: [
                  "Verified US co-sell opportunities logged in AWS ACE and Microsoft Partner Center.",
                  "US Channel partner & distributor contracting (Carahsoft, TD SYNNEX, Arrow).",
                  "PRM implemented with service-level consumption tracking data visible.",
                  "Customer-ready battlecard kit and co-pitch plays for cloud account executives.",
                ],
              },
              impactOutcomes: {
                headline: "Attributable North American traction and MDF cash grants.",
                metrics: [
                  { metric: "2–4×", label: "Higher US Field Engagement" },
                  { metric: "$300K+", label: "In Hyperscaler MDF Unlocked" },
                  { metric: "1–2 Qtrs", label: "Faster US Pipeline Visibility" },
                ],
                bullets: [
                  "Direct access and structured co-pitch cadences with regional hyperscaler account executives.",
                  "Authorize US distributors to tap enterprise and federal procurement vehicles.",
                  "Audited deal registrations and cloud attribution models proving repeatable North American traction.",
                ],
              },
            },
            novax: {
              id: "novax",
              name: "SaaSNova NovaX",
              tag: "6 MONTHS · SCALE",
              tagColor: "bg-sky-50 text-[#008BF8] border-sky-200/80",
              duration: "6 Months · Multi-Cloud Parity",
              stageBadge: "Series B → Series C",
              briefDesc: "Unified 3-cloud engine across AWS, Azure, GCP & GSI scale.",
              problemPrompt: "Scaling on one cloud, need multi-cloud parity across AWS, Azure, GCP?",
              resolutionText: "Resolved by: NovaX Multi-Cloud Global Scale",
              solutionName: "NovaX: Multi-Cloud Acceleration & Global Scale",
              solutionDescription:
                "One program. One team. Comprehensive execution and accountability across AWS, Azure, and GCP. Standardize private offer frameworks, scale GSI co-selling, and tap into enterprise EDP/MACC commit drawdowns.",
              iconName: "Globe",
              idealStageFit: {
                stage: "Series B → Series C (Multi-Cloud Maturity)",
                description:
                  "For ISVs expanding beyond early single-cloud traction into repeatable, high-volume multi-cloud revenue across AWS, Microsoft Azure, and Google Cloud.",
                bullets: [
                  "Series B → Series C enterprise software teams",
                  "Expanding from single-cloud to multi-cloud maturity",
                  "Operationalizing co-sell workflows at enterprise scale",
                ],
              },
              executionScope: {
                headline: "Scale your multi-cloud co-sell engine for high-volume growth.",
                bullets: [
                  "Scale partner-led pipeline volume across AWS, Azure, and GCP.",
                  "Automate PRM lifecycle workflows for high-capacity deal flow.",
                  "Deliver rigorous executive and board-level alliance reporting.",
                  "Structure joint co-sell incentives and distributor master service agreements.",
                ],
              },
              outputsDeliverables: {
                headline: "Concurrent 3-cloud infrastructure and tier escalation.",
                bullets: [
                  "Validated co-sell opportunities across ACE, Partner Center, and Partner Advantage.",
                  "Scalable attribution model for cloud-influenced and partner-sourced ARR.",
                  "Top-tier GSI alliances (Accenture, Deloitte, Slalom) with prioritized sales plays.",
                  "Multi-cloud SaaS metering frameworks and standardized CPPO private offer terms.",
                ],
              },
              impactOutcomes: {
                headline: "High-capacity multi-cloud growth and enterprise drawdowns.",
                metrics: [
                  { metric: "3–5×", label: "Attributable Cloud Pipeline Growth" },
                  { metric: "25–40%", label: "Lift in Overall Marketplace ARR" },
                  { metric: "40–60%", label: "Fewer Co-Sell Rejections" },
                ],
                bullets: [
                  "Concurrent co-sell operations running across AWS, Azure, and GCP consoles.",
                  "Enterprise buyers purchase directly against pre-committed cloud budgets (AWS EDC, Azure MACC).",
                  "Automated PRM governance across partner recruitment, deal registration, and commissions.",
                ],
              },
            },
          },
        },
        fractionalOperators: {
          services: {
            pdmaas: {
              id: "pdmaas",
              name: "Partner Development Manager (PDM)",
              tag: "CO-SELL PIPELINE",
              duration: "Dedicated Weekly Cadence",
              stageBadge: "Seed → Series B",
              problemPrompt: "Our internal AEs don't know how to navigate cloud reps or ACE portals?",
              resolutionText: "Resolved by: Partner Development Manager as a Service (PDM)",
              solutionName: "Partner Development Manager as a Service (PDM)",
              solutionDescription:
                "Embed an ex-hyperscaler partner development manager directly into your team to qualify opportunities, navigate cloud account reps, and accelerate co-sell velocity with zero AE drag.",
              iconName: "Users",
              idealStageFit: {
                stage: "Seed → Series B software teams",
                description: "For teams with live listings whose sales reps struggle with cloud portal workflows.",
                bullets: [
                  "Live on AWS, Azure, or GCP with minimal co-sell deal flow",
                  "AEs wasting 15+ hours/week manually entering ACE portal deals",
                  "Need weekly field alignment with regional hyperscaler reps",
                ],
              },
              executionScope: {
                headline: "Embed a seasoned PDM directly in your team to run weekly co-sell syncs.",
                bullets: [
                  "Drive account mapping and weekly pipeline syncs with cloud account sellers.",
                  "Manage end-to-end deal progression inside AWS ACE & Microsoft Partner Center.",
                  "Structure private offers and unlock available hyperscaler cash MDF/MAP funds.",
                ],
              },
              outputsDeliverables: {
                headline: "Weekly co-sell governance and rep-level pipeline synchronization.",
                bullets: [
                  "Qualified pipeline logged and managed in ACE & Partner Center consoles.",
                  "Weekly co-sell cadences established with regional cloud account teams.",
                  "Full private offer and CPPO execution handled directly for your sales reps.",
                ],
              },
              impactOutcomes: {
                headline: "Accelerated co-sell deal flow and zero AE administration drag.",
                metrics: [
                  { metric: "3×", label: "Higher Co-Sell Velocity" },
                  { metric: "15+ Hrs", label: "Saved Weekly Per AE" },
                  { metric: "100%", label: "ACE Deal Hygiene Compliance" },
                ],
                bullets: [
                  "Fast-track enterprise private offers through pre-committed cloud budgets.",
                  "Keep internal sales reps focused strictly on closing customers.",
                ],
              },
            },
            pmmaas: {
              id: "pmmaas",
              name: "Partner Marketing Manager (PMM)",
              tag: "NARRATIVES & MDF",
              duration: "Continuous Production",
              stageBadge: "Series A → Series C",
              problemPrompt: "Cloud sales reps don't pitch us because we lack joint narrative battlecards?",
              resolutionText: "Resolved by: Partner Marketing Manager as a Service (PMM)",
              solutionName: "Partner Marketing Manager as a Service (PMM)",
              solutionDescription:
                "Cloud sales reps ignore generic decks. We craft cloud-native 'Better Together' narratives, seller battlecards, and secure funded cash marketing grants that drive inbound pipeline.",
              iconName: "Sparkles",
              idealStageFit: {
                stage: "Series A → Series C software teams",
                description: "For ISVs needing rep-ready collateral and cash MDF grant approvals from hyperscalers.",
                bullets: [
                  "Software listed on cloud marketplaces but lacking seller differentiation",
                  "Need approved cash MDF grants to fund joint go-to-market campaigns",
                  "Cloud sales reps asking for 1-pagers showing commit burn mechanics",
                ],
              },
              executionScope: {
                headline: "Craft battlecards and win approved hyperscaler marketing cash grants.",
                bullets: [
                  "Author cloud-native 'Better Together' solution briefs and seller battlecards.",
                  "Apply for, negotiate, and unlock approved hyperscaler cash MDF grants.",
                  "Coordinate joint webinars, co-branded campaigns, and cloud summit activations.",
                ],
              },
              outputsDeliverables: {
                headline: "Rep-ready narrative assets and audited marketing fund approvals.",
                bullets: [
                  "Cloud-aligned 1-pagers & rep-ready battlecards with trigger criteria.",
                  "Approved cash MDF applications submitted directly to cloud marketing teams.",
                  "Optimized marketplace storefront listings tailored for buyer conversion.",
                ],
              },
              impactOutcomes: {
                headline: "Approved marketing capital and high-converting seller collateral.",
                metrics: [
                  { metric: "$300K+", label: "MDF Cash Grants Unlocked" },
                  { metric: "4×", label: "Rep Engagement On Battlecards" },
                  { metric: "Zero", label: "Internal Marketing Drag" },
                ],
                bullets: [
                  "Directly fund demand-gen campaigns with hyperscaler marketing dollars.",
                  "Arm cloud reps with assets explaining why your product burns cloud commit.",
                ],
              },
            },
            palaas: {
              id: "palaas",
              name: "Partner Alliance Leader (PAL)",
              tag: "STRATEGIC LEADERSHIP",
              duration: "Executive Retainer",
              stageBadge: "Series B → Pre-IPO",
              problemPrompt: "Need executive boardroom leadership for cloud QBRs & strategic GSI alliances?",
              resolutionText: "Resolved by: Partner Alliance Leader as a Service (PAL)",
              solutionName: "Partner Alliance Leader as a Service (PAL)",
              solutionDescription:
                "Senior executive boardroom leadership to author and lead cloud QBRs, negotiate Premier partner tier upgrades, and formalize strategic GSI alliances across AWS, Azure, and GCP.",
              iconName: "Award",
              idealStageFit: {
                stage: "Series B → Pre-IPO enterprise software ISVs",
                description: "For growth-stage leadership seeking executive cloud alliance representation.",
                bullets: [
                  "Expanding multi-cloud alliances across AWS, Microsoft Azure, and GCP",
                  "Executive teams preparing for board-level QBRs with cloud vice presidents",
                  "Scaling joint pipeline through top-tier Global System Integrators (GSIs)",
                ],
              },
              executionScope: {
                headline: "Provide boardroom-level alliance leadership and tier progression.",
                bullets: [
                  "Lead executive cloud QBRs and strategic alignment with cloud General Managers.",
                  "Structure multi-year roadmap for Premier/Top-Tier partner competency status.",
                  "Build enterprise co-selling frameworks with top global consultancies and GSIs.",
                ],
              },
              outputsDeliverables: {
                headline: "Executive governance scorecards and strategic GSI partnership contracts.",
                bullets: [
                  "Executive QBR presentation kits and board-level alliance revenue reporting.",
                  "Tier escalation documentation ensuring audit readiness for Premier designations.",
                  "Formalized joint GTM sales plays with targeted GSI alliance teams.",
                ],
              },
              impactOutcomes: {
                headline: "Top-tier partner designations and predictable boardroom alliance governance.",
                metrics: [
                  { metric: "Premier", label: "Fast-Track Tier Advancement" },
                  { metric: "3–5×", label: "GSI Co-Sell Pipeline Lift" },
                  { metric: "70%", label: "Cost Savings vs. VP Full-Time Hire" },
                ],
                bullets: [
                  "Executive cloud leadership in your Slack without the $350K+ hiring lag.",
                  "Direct escalation paths to cloud leadership when deals hit friction.",
                ],
              },
            },
          },
        },
        systemsOps: {
          systems: {
            prmaas: {
              id: "prmaas",
              name: "Partner Revenue Measurement (PRM · Free)",
              tag: "100% FREE · IAC ATTRIBUTION",
              duration: "Turnkey Implementation",
              stageBadge: "Multi-Cloud Teams",
              problemPrompt: "Losing revenue attribution & lack automated IaC/Terraform tagging?",
              resolutionText: "Resolved by: Partner Revenue Measurement (PRM · Free)",
              solutionName: "Partner Revenue Measurement (PRM · 100% Free)",
              solutionDescription:
                "Prevent deal leakage permanently with architecture-aware tagging, native Terraform modules, and automated CRM-to-Cloud deal attribution—delivered 100% free to eligible partners.",
              iconName: "Database",
              idealStageFit: {
                stage: "ISVs scaling multi-account cloud environments",
                description: "For teams experiencing untracked deal flow, split commissions, or unassigned ACE attribution.",
                bullets: [
                  "Losing revenue attribution due to missing cloud resource tags",
                  "Need automated deal mapping between Salesforce/HubSpot and AWS ACE",
                  "DevOps teams reluctant to write custom cloud tracking scripts",
                ],
              },
              executionScope: {
                headline: "Deploy turnkey Terraform and automated CRM-to-Cloud attribution rails.",
                bullets: [
                  "Deploy native Terraform, CDK, and CloudFormation infrastructure tagging modules.",
                  "Automate bidirectional CRM sync for ACE, Microsoft Partner Center, and GCP.",
                  "Audit existing cloud workload accounts to eliminate unassigned revenue leakage.",
                ],
              },
              outputsDeliverables: {
                headline: "Production-ready IaC templates and automated pipeline attribution dashboards.",
                bullets: [
                  "Turnkey Terraform & CloudFormation code repositories with zero engineering drag.",
                  "Real-time partner attribution dashboards showing influenced vs. sourced revenue.",
                  "Standardized tagging taxonomy documentation for DevOps and FinOps teams.",
                ],
              },
              impactOutcomes: {
                headline: "100% cloud revenue capture and zero deal leakage across channels.",
                metrics: [
                  { metric: "100%", label: "Revenue Attribution Capture" },
                  { metric: "Zero", label: "Deal Leakage Across Channels" },
                  { metric: "Free", label: "Complimentary Setup for Partners" },
                ],
                bullets: [
                  "Capture every dollar of cloud consumption attributed directly to your software.",
                  "Full DevOps-approved code delivered ready for production CI/CD pipelines.",
                ],
              },
            },
            pcmaas: {
              id: "pcmaas",
              name: "Partner Central Migration (PCM · Free)",
              tag: "100% FREE · ZERO DOWNTIME",
              duration: "Migration Sprint",
              stageBadge: "AWS Partner Network",
              problemPrompt: "AWS Partner Central unified console transition is breaking our IAM/SSO?",
              resolutionText: "Resolved by: Partner Central Migration as a Service (PCM · Free)",
              solutionName: "Partner Central Migration as a Service (PCM · 100% Free)",
              solutionDescription:
                "Zero-disruption AWS Partner Central cutover with full IAM, SSO, and Entra ID permission mapping, eliminating duplicate registration risks—100% free engagement.",
              iconName: "RefreshCw",
              idealStageFit: {
                stage: "AWS Partners transitioning to unified Partner Central",
                description: "For organizations needing flawless migration without sales rep login lockouts or lost ACE records.",
                bullets: [
                  "Migrating legacy APN accounts into the new unified Partner Central console",
                  "Sales reps experiencing IAM or Okta/Entra ID SSO permission errors",
                  "Risk of creating duplicate registrations or losing historical deal logs",
                ],
              },
              executionScope: {
                headline: "Execute zero-downtime console cutover and role-based IAM mapping.",
                bullets: [
                  "Map user roles across Marketplace seller consoles and ACE Partner Central.",
                  "Configure federated enterprise SSO (Okta, Azure Entra ID, Google Workspace).",
                  "Validate pipeline integrity ensuring zero lost deal history or active leads.",
                ],
              },
              outputsDeliverables: {
                headline: "Validated console cutover and verified enterprise IAM permission runbooks.",
                bullets: [
                  "Step-by-step executive cutover runbook with zero downtime for sales reps.",
                  "Audited IAM policy documents with principle of least privilege.",
                  "Post-migration verification testing across ACE registrations and private offers.",
                ],
              },
              impactOutcomes: {
                headline: "Seamless migration, zero sales disruption, and bulletproof console security.",
                metrics: [
                  { metric: "Zero", label: "Sales Rep Downtime" },
                  { metric: "100%", label: "Historical Deal Preservation" },
                  { metric: "Free", label: "Complimentary Migration Service" },
                ],
                bullets: [
                  "Seamless console cutover with zero interruption to active co-sell deals.",
                  "Full enterprise security compliance with federated SSO configuration.",
                ],
              },
            },
          },
        },
        storefront: {
          row1Logos: [
            { name: "New Relic", src: "/newrelic.svg" },
            { name: "Druva", src: "/Druva_Logo_tagline_Color.svg" },
            { name: "Freshworks", src: "/freshworks-logo-png.png" },
            { name: "Postman", src: "/postman.svg" },
            { name: "HashiCorp", src: "/hashicorp-ar21.svg" },
            { name: "Arctic Wolf", src: "/arcticwolf.png" },
            { name: "ClickHouse", src: "/clickhouse-1.svg" },
            { name: "ZoomInfo", src: "/zoominfo.svg" },
            { name: "Safe", src: "/safe.svg" },
            { name: "Denodo", src: "/denodo.svg" },
            { name: "Jamf", src: "/jamf.png" },
          ],
          row2Logos: [
            { name: "Carahsoft", src: "/carahsoft.svg" },
            { name: "Nexla", src: "/nexla.svg" },
            { name: "Kore.ai", src: "/kore-ai-logo-png_seeklogo-504534.png" },
            { name: "Fastly", src: "/Fastly--Streamline-Svg-Logos.svg" },
            { name: "BeyondTrust", src: "/beyondtrust.svg" },
            { name: "Contrast Security", src: "/contrast-security.svg" },
            { name: "Workspan", src: "/workspan.svg" },
            { name: "AppViewX", src: "/appviewx.svg" },
            { name: "LiveRamp", src: "/liveramp.svg" },
            { name: "Penta Security", src: "/pentasecurity.svg" },
            { name: "PharmacoEvidence", src: "/pharmocoevidence-logo.png" },
          ],
          stories: [
            {
              id: "aws-storefront",
              company: "Amazon Web Services (AWS)",
              shortName: "AWS",
              logoSrc: "/aws-logo.png",
              testimonials: [
                {
                  name: "AWS Marketplace Product Leader",
                  role: "AWS Marketplace Core Product Team",
                  initials: "AWS",
                  quote:
                    "SaaSNova's expertise and collaboration were instrumental in shaping the AWS Marketplace Storefront experience.",
                },
              ],
            },
            {
              id: "isv-storefront",
              company: "Global ISV Leadership",
              shortName: "Global ISV",
              logoSrc: "/postman.svg",
              testimonials: [
                {
                  name: "Global ISV CEO",
                  role: "Enterprise SaaS Partner",
                  initials: "CEO",
                  quote:
                    "SaaSNova's partnership has been invaluable in bringing our vision to life.",
                },
              ],
            },
            {
              id: "saasnova-storefront",
              company: "SaaSNova Alliances",
              shortName: "SaaSNova",
              logoSrc: "/images/saasify-logo.png",
              testimonials: [
                {
                  name: "SaaSNova Founder",
                  role: "Strategic Alliances & Marketplace Co-Sell",
                  initials: "SN",
                  quote:
                    "A true strategic partner in our AWS Marketplace journey.",
                },
              ],
            },
          ],
        },
      },
    },
  ];

  for (const cfg of configs) {
    await prisma.globalConfig.upsert({
      where: { key: cfg.key },
      update: {
        configData: cfg.configData as object,
        updatedBy: "Seed Script",
      },
      create: {
        key: cfg.key,
        configData: cfg.configData as object,
        updatedBy: "Seed Script",
      },
    });
  }
}

async function seedSitePages() {
  for (const page of INITIAL_PAGES_CONTENT) {
    const upsertedPage = await prisma.sitePage.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        category: page.category,
        heroEyebrow: page.heroEyebrow ?? null,
        heroTitle: page.heroTitle,
        heroSubtitle: page.heroSubtitle,
        heroCtaText: page.heroCtaText ?? null,
        heroCtaLink: page.heroCtaLink ?? null,
        heroSecondaryCtaText: page.heroSecondaryCtaText ?? null,
        heroSecondaryCtaLink: page.heroSecondaryCtaLink ?? null,
        heroImageUrl: page.heroImageUrl ?? null,
        metaTitle: page.metaTitle ?? null,
        metaDescription: page.metaDescription,
        status: page.status,
        updatedBy: page.updatedBy,
      },
      create: {
        id: page.id,
        slug: page.slug,
        title: page.title,
        category: page.category,
        heroEyebrow: page.heroEyebrow ?? null,
        heroTitle: page.heroTitle,
        heroSubtitle: page.heroSubtitle,
        heroCtaText: page.heroCtaText ?? null,
        heroCtaLink: page.heroCtaLink ?? null,
        heroSecondaryCtaText: page.heroSecondaryCtaText ?? null,
        heroSecondaryCtaLink: page.heroSecondaryCtaLink ?? null,
        heroImageUrl: page.heroImageUrl ?? null,
        metaTitle: page.metaTitle ?? null,
        metaDescription: page.metaDescription,
        status: page.status,
        updatedBy: page.updatedBy,
      },
    });

    for (let index = 0; index < page.sections.length; index++) {
      const section = page.sections[index];
      await prisma.pageSection.upsert({
        where: {
          pageId_sectionKey: {
            pageId: upsertedPage.id,
            sectionKey: section.id,
          },
        },
        update: {
          sortOrder: index,
          name: section.name,
          eyebrow: section.eyebrow ?? null,
          headline: section.headline ?? null,
          subtitle: section.subtitle ?? null,
          body: section.body ?? null,
          bullets: section.bullets ?? undefined,
          ctaText: section.ctaText ?? null,
          ctaLink: section.ctaLink ?? null,
          imageUrl: section.imageUrl ?? null,
          imageAlt: section.imageAlt ?? null,
          cards: section.cards ? (section.cards as unknown as object) : undefined,
          meta: section.meta ? (section.meta as unknown as object) : undefined,
        },
        create: {
          pageId: upsertedPage.id,
          sectionKey: section.id,
          sortOrder: index,
          name: section.name,
          eyebrow: section.eyebrow ?? null,
          headline: section.headline ?? null,
          subtitle: section.subtitle ?? null,
          body: section.body ?? null,
          bullets: section.bullets ?? undefined,
          ctaText: section.ctaText ?? null,
          ctaLink: section.ctaLink ?? null,
          imageUrl: section.imageUrl ?? null,
          imageAlt: section.imageAlt ?? null,
          cards: section.cards ? (section.cards as unknown as object) : undefined,
          meta: section.meta ? (section.meta as unknown as object) : undefined,
        },
      });
    }
  }
}

async function seedMediaAssets() {
  for (let i = 0; i < INITIAL_MEDIA_ASSETS.length; i++) {
    const asset = INITIAL_MEDIA_ASSETS[i];
    await prisma.mediaAsset.upsert({
      where: { id: asset.id },
      update: {
        name: asset.name,
        category: asset.category,
        src: asset.src,
        alt: asset.alt,
        fileSize: asset.fileSize,
        dimensions: asset.dimensions ?? null,
        tags: asset.tags,
        inUseLocations: asset.inUseLocations,
        sortOrder: i,
      },
      create: {
        id: asset.id,
        name: asset.name,
        category: asset.category,
        src: asset.src,
        alt: asset.alt,
        fileSize: asset.fileSize,
        dimensions: asset.dimensions ?? null,
        tags: asset.tags,
        inUseLocations: asset.inUseLocations,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < CLIENT_LOGO_ASSETS.length; i++) {
    const logo = CLIENT_LOGO_ASSETS[i];
    await prisma.mediaAsset.upsert({
      where: { id: logo.id },
      update: {
        name: `${logo.name} Client Logo`,
        category: "client_logos",
        src: logo.src,
        alt: logo.name,
        fileSize: "SVG/PNG",
        tags: ["Client", "ISV", "Marquee"],
        inUseLocations: ["Homepage Client Logos Marquee"],
        sortOrder: 100 + i,
      },
      create: {
        id: logo.id,
        name: `${logo.name} Client Logo`,
        category: "client_logos",
        src: logo.src,
        alt: logo.name,
        fileSize: "SVG/PNG",
        tags: ["Client", "ISV", "Marquee"],
        inUseLocations: ["Homepage Client Logos Marquee"],
        sortOrder: 100 + i,
      },
    });
  }
}

async function seedResources() {
  const fullBySlug = new Map(FULL_BLOG_ARTICLES.map((a) => [a.slug, a]));

  for (let i = 0; i < BLOG_POSTS.length; i++) {
    const post = BLOG_POSTS[i];
    const full = fullBySlug.get(post.slug);
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: full?.title ?? post.title,
        shortTitle: full?.shortTitle ?? post.title,
        category: post.category,
        filterCategories: full?.filterCategories ?? ["all"],
        dateLabel: post.date,
        readTime: post.readTime,
        authorName: full?.author.name ?? post.author,
        authorRole: full?.author.role ?? "Founder & Cloud GTM Architect",
        authorAvatar: full?.author.avatar ?? "/images/jen-dp.jpg",
        image: post.image,
        summary: post.summary,
        takeaways: post.takeaways,
        contentParagraphs: post.contentParagraphs,
        toc: full?.toc ?? undefined,
        htmlContent: full?.htmlContent ?? null,
        featured: Boolean(post.featured),
        sortOrder: i,
      },
      create: {
        id: post.id,
        slug: post.slug,
        title: full?.title ?? post.title,
        shortTitle: full?.shortTitle ?? post.title,
        category: post.category,
        filterCategories: full?.filterCategories ?? ["all"],
        dateLabel: post.date,
        readTime: post.readTime,
        authorName: full?.author.name ?? post.author,
        authorRole: full?.author.role ?? "Founder & Cloud GTM Architect",
        authorAvatar: full?.author.avatar ?? "/images/jen-dp.jpg",
        image: post.image,
        summary: post.summary,
        takeaways: post.takeaways,
        contentParagraphs: post.contentParagraphs,
        toc: full?.toc ?? undefined,
        htmlContent: full?.htmlContent ?? null,
        featured: Boolean(post.featured),
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < SHOW_EPISODES.length; i++) {
    const ep = SHOW_EPISODES[i];
    await prisma.showEpisode.upsert({
      where: { id: ep.id },
      update: {
        episodeNumber: ep.episodeNumber,
        title: ep.title,
        duration: ep.duration,
        youtubeId: ep.youtubeId,
        embedUrl: ep.embedUrl,
        description: ep.description,
        tag: ep.tag,
        isShort: Boolean(ep.isShort),
        isWebinar: Boolean(ep.isWebinar),
        sortOrder: i,
      },
      create: {
        id: ep.id,
        episodeNumber: ep.episodeNumber,
        title: ep.title,
        duration: ep.duration,
        youtubeId: ep.youtubeId,
        embedUrl: ep.embedUrl,
        description: ep.description,
        tag: ep.tag,
        isShort: Boolean(ep.isShort),
        isWebinar: Boolean(ep.isWebinar),
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < CASE_STUDIES.length; i++) {
    const cs = CASE_STUDIES[i];
    await prisma.caseStudy.upsert({
      where: { id: cs.id },
      update: {
        slug: slugify(cs.client),
        client: cs.client,
        title: cs.title,
        badge: cs.badge,
        subtitle: cs.subtitle ?? null,
        refCode: cs.refCode ?? null,
        partnerTier: cs.partnerTier ?? null,
        beforeState: cs.beforeState ?? null,
        afterState: cs.afterState ?? null,
        logo: cs.logo,
        situation: cs.situation,
        challenge: cs.challenge,
        solution: cs.solution,
        benefits: cs.benefits,
        results: cs.results,
        sortOrder: i,
      },
      create: {
        id: cs.id,
        slug: slugify(cs.client),
        client: cs.client,
        title: cs.title,
        badge: cs.badge,
        subtitle: cs.subtitle ?? null,
        refCode: cs.refCode ?? null,
        partnerTier: cs.partnerTier ?? null,
        beforeState: cs.beforeState ?? null,
        afterState: cs.afterState ?? null,
        logo: cs.logo,
        situation: cs.situation,
        challenge: cs.challenge,
        solution: cs.solution,
        benefits: cs.benefits,
        results: cs.results,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < WEBINARS.length; i++) {
    const w = WEBINARS[i];
    await prisma.webinar.upsert({
      where: { id: w.id },
      update: {
        title: w.title,
        duration: w.duration,
        tag: w.tag,
        speaker: w.speaker,
        role: w.role,
        youtubeId: w.youtubeId,
        embedUrl: w.embedUrl,
        description: w.description,
        keyTakeaways: w.keyTakeaways,
        sortOrder: i,
      },
      create: {
        id: w.id,
        title: w.title,
        duration: w.duration,
        tag: w.tag,
        speaker: w.speaker,
        role: w.role,
        youtubeId: w.youtubeId,
        embedUrl: w.embedUrl,
        description: w.description,
        keyTakeaways: w.keyTakeaways,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < EVENTS.length; i++) {
    const ev = EVENTS[i];
    await prisma.eventItem.upsert({
      where: { id: ev.id },
      update: {
        title: ev.title,
        dateLabel: ev.date,
        location: ev.location,
        venue: ev.venue,
        description: ev.description,
        tag: ev.tag,
        isUpcoming: ev.isUpcoming,
        image: ev.image ?? null,
        rsvpUrl: ev.rsvpUrl ?? null,
        ctaText: ev.ctaText ?? null,
        externalLink: ev.externalLink ?? null,
        sortOrder: i,
      },
      create: {
        id: ev.id,
        title: ev.title,
        dateLabel: ev.date,
        location: ev.location,
        venue: ev.venue,
        description: ev.description,
        tag: ev.tag,
        isUpcoming: ev.isUpcoming,
        image: ev.image ?? null,
        rsvpUrl: ev.rsvpUrl ?? null,
        ctaText: ev.ctaText ?? null,
        externalLink: ev.externalLink ?? null,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < NEWS_ITEMS.length; i++) {
    const item = NEWS_ITEMS[i];
    await prisma.newsItem.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        category: item.category,
        dateLabel: item.date,
        location: item.location,
        summary: item.summary,
        image: item.image,
        url: item.url,
        isExternal: Boolean(item.isExternal),
        ...(item.article ? { article: item.article as object } : {}),
        sortOrder: i,
      },
      create: {
        id: item.id,
        title: item.title,
        category: item.category,
        dateLabel: item.date,
        location: item.location,
        summary: item.summary,
        image: item.image,
        url: item.url,
        isExternal: Boolean(item.isExternal),
        ...(item.article ? { article: item.article as object } : {}),
        sortOrder: i,
      },
    });
  }
}

async function seedCareerRoles() {
  for (let i = 0; i < OPEN_ROLES.length; i++) {
    const role = OPEN_ROLES[i];
    await prisma.careerRole.upsert({
      where: { slug: role.id },
      update: {
        code: role.code,
        shortRegion: role.shortRegion,
        title: role.title,
        fullTitle: role.fullTitle,
        applyOption: role.applyOption,
        cardLocation: role.cardLocation,
        detailLocation: role.detailLocation,
        workMode: role.workMode,
        ecosystems: role.ecosystems,
        cardSummary: role.cardSummary,
        aboutRole: role.aboutRole,
        ownership: role.ownership as unknown as object,
        whoYouAreIntro: role.whoYouAreIntro ?? null,
        whoYouAre: role.whoYouAre,
        whoYouAreOutro: role.whoYouAreOutro ?? null,
        workEnvironment: role.workEnvironment ?? undefined,
        whatYouWillGain: role.whatYouWillGain as unknown as object,
        howToApply: role.howToApply,
        accent: role.accent,
        sortOrder: i,
      },
      create: {
        id: role.id,
        slug: role.id,
        code: role.code,
        shortRegion: role.shortRegion,
        title: role.title,
        fullTitle: role.fullTitle,
        applyOption: role.applyOption,
        cardLocation: role.cardLocation,
        detailLocation: role.detailLocation,
        workMode: role.workMode,
        ecosystems: role.ecosystems,
        cardSummary: role.cardSummary,
        aboutRole: role.aboutRole,
        ownership: role.ownership as unknown as object,
        whoYouAreIntro: role.whoYouAreIntro ?? null,
        whoYouAre: role.whoYouAre,
        whoYouAreOutro: role.whoYouAreOutro ?? null,
        workEnvironment: role.workEnvironment ?? undefined,
        whatYouWillGain: role.whatYouWillGain as unknown as object,
        howToApply: role.howToApply,
        accent: role.accent,
        sortOrder: i,
      },
    });
  }
}

async function seedCrmAndAudit() {
  for (const lead of INITIAL_LEADS) {
    await prisma.leadInquiry.upsert({
      where: { refCode: lead.refCode },
      update: {},
      create: {
        id: lead.id,
        refCode: lead.refCode,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        company: lead.company,
        targetCloud: lead.targetCloud,
        marketplaceStatus: lead.marketplaceStatus,
        serviceInterest: lead.serviceInterest,
        message: lead.message,
        status: lead.status,
        notes: lead.notes ?? null,
      },
    });
  }

  for (const booking of INITIAL_CALENDLY_BOOKINGS) {
    await prisma.calendlyBooking.upsert({
      where: { bookingRef: booking.bookingRef },
      update: {},
      create: {
        id: booking.id,
        bookingRef: booking.bookingRef,
        inviteeName: booking.inviteeName,
        inviteeEmail: booking.inviteeEmail,
        company: booking.company,
        sessionType: booking.sessionType,
        scheduledTime: booking.scheduledTime,
        duration: booking.duration,
        sourcePage: booking.sourcePage,
        triggerCta: booking.triggerCta,
        host: booking.host,
        status: booking.status,
        meetingUrl: booking.meetingUrl,
        notes: booking.notes ?? null,
      },
    });
  }

  for (const tick of INITIAL_TICKETS) {
    await prisma.supportTicket.upsert({
      where: { ticketNumber: tick.ticketNumber },
      update: {},
      create: {
        id: tick.id,
        ticketNumber: tick.ticketNumber,
        firstName: tick.firstName,
        lastName: tick.lastName,
        email: tick.email,
        company: tick.company,
        category: tick.category,
        priority: tick.priority,
        message: tick.message,
        status: tick.status,
        assignedTo: tick.assignedTo ?? null,
      },
    });
  }

  for (const sub of INITIAL_SUBSCRIBERS) {
    await prisma.newsletterSubscriber.upsert({
      where: { email: sub.email },
      update: {},
      create: {
        id: sub.id,
        email: sub.email,
        sourcePage: sub.sourcePage,
        status: sub.status,
      },
    });
  }

  for (const partner of INITIAL_PARTNERS) {
    await prisma.partnerRegistration.upsert({
      where: { id: partner.id },
      update: {},
      create: {
        id: partner.id,
        name: partner.name,
        email: partner.email,
        company: partner.company,
        cloudEcosystem: partner.cloudEcosystem,
        orgType: partner.orgType,
        focusArea: partner.focusArea,
        jobTitle: partner.jobTitle ?? null,
        division: partner.division ?? null,
        status: partner.status,
      },
    });
  }

  for (const log of INITIAL_AUDIT_LOGS) {
    await prisma.auditLog.upsert({
      where: { id: log.id },
      update: {},
      create: {
        id: log.id,
        operatorEmail: log.operatorEmail,
        operatorRole: log.operatorRole,
        actionType: log.actionType,
        entityType: log.entityType,
        targetEntity: log.targetEntity,
        changeSummary: log.changeSummary,
        previousValue: log.previousValue ?? null,
        newValue: log.newValue ?? null,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        status: log.status,
        createdAt: new Date(log.timestamp),
      },
    });
  }
}

async function main() {
  console.log("Seeding SaaSNova database...");
  await seedGlobalConfigs();
  await seedSitePages();
  await seedMediaAssets();
  await seedResources();
  await seedCareerRoles();
  await seedCrmAndAudit();
  console.log("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
