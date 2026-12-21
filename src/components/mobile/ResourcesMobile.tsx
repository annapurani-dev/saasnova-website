"use client";

import ResourceStudioSwitcher from "@/components/resources/ResourceStudioSwitcher";
import type { ResourceView } from "@/components/resources/resourcesData";
import { MobileGlassHero } from "@/components/mobile/shared/MobileUi";
import type { ResourceChannelCopy, ResourceChannelKey } from "@/components/resources/channelCopy";

/**
 * Phone header for the Resources hub. The channel stages below it are shared
 * with desktop so each video embed and dossier mounts only once.
 */
export function ResourcesHeroMobile({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="lg:hidden">
      <MobileGlassHero
        id="m-resources-hero"
        align="left"
        eyebrow={eyebrow}
        eyebrowIcon={<span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />}
        title={title}
        subtitle={subtitle}
      />
    </div>
  );
}

export function ResourcesChannelBarMobile({
  activeView,
  onViewChange,
  copy,
}: {
  activeView: ResourceView;
  onViewChange: (view: ResourceView) => void;
  copy?: Record<ResourceChannelKey, ResourceChannelCopy>;
}) {
  return (
    <div className="lg:hidden mb-6">
      <ResourceStudioSwitcher
        variant="horizontal"
        activeView={activeView}
        onViewChange={onViewChange}
        copy={copy}
      />
    </div>
  );
}
