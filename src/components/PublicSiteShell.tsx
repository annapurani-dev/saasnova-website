"use client";

import { usePathname } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import AnalyticsEvents from "@/components/AnalyticsEvents";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FooterMobile from "@/components/mobile/FooterMobile";
import ChatbotWidget from "@/components/ChatbotWidget";
import SiteBackdrop from "@/components/SiteBackdrop";
import SectionNavRail from "@/components/SectionNavRail";
import type {
  AnnouncementStripConfig,
  GlobalFooterConfig,
  GlobalHeaderConfig,
} from "@/types/admin";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

interface PublicSiteShellProps {
  children: React.ReactNode;
  announcementConfig?: AnnouncementStripConfig;
  headerConfig?: GlobalHeaderConfig;
  footerConfig?: GlobalFooterConfig;
}

export default function PublicSiteShell({
  children,
  announcementConfig,
  headerConfig,
  footerConfig,
}: PublicSiteShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  return (
    <>
      <SiteBackdrop />
      <Navbar
        announcementConfig={announcementConfig}
        headerConfig={headerConfig}
      />
      <SectionNavRail />
      <main className="relative z-0 flex-1">{children}</main>
      <FooterMobile footerConfig={footerConfig} />
      <Footer footerConfig={footerConfig} />
      <ChatbotWidget pageUri={pathname || "/"} />
      {GA_MEASUREMENT_ID && (
        <>
          <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
          <AnalyticsEvents />
        </>
      )}
    </>
  );
}
