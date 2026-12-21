import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import PublicSiteShell from "@/components/PublicSiteShell";
import { getPublishedGlobals } from "@/server/queries/publicContent";
import type {
  AnnouncementStripConfig,
  GlobalFooterConfig,
  GlobalHeaderConfig,
} from "@/types/admin";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["500", "700", "800"],
});

export const metadata: Metadata = {
  title: "SaaSNova | The Operator-Led Cloud GTM Execution Engine",
  description:
    "Accelerate cloud marketplace revenue across AWS, Azure, and GCP. Co-sell submissions, field enablement, deal validation, and board-ready pipeline delivered.",
  icons: {
    icon: "/logo-favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globals = await getPublishedGlobals();

  return (
    <html lang="en" className={`scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}>
      <body
        className="relative flex min-h-screen flex-col antialiased font-sans text-[#0F1923]"
        style={{ backgroundColor: "transparent" }}
      >
        <PublicSiteShell
          announcementConfig={globals.announcement_strip as AnnouncementStripConfig | undefined}
          headerConfig={globals.global_header as GlobalHeaderConfig | undefined}
          footerConfig={globals.global_footer as GlobalFooterConfig | undefined}
        >
          {children}
        </PublicSiteShell>
      </body>
    </html>
  );
}
