import type { GlobalHeaderConfig, NavChildLink, NavLinkItem } from "@/types/admin";

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { id: "home", label: "Home", href: "/" },
  {
    id: "solutions",
    label: "Solutions",
    href: "/solutions/storefront",
    children: [
      {
        label: "Storefront",
        description: "Marketplace storefront & private offers",
        href: "/solutions/storefront",
      },
      {
        label: "Programs",
        description: "Ignite, SuperNova, and NovaX",
        href: "/solutions/growth-programs",
      },
      {
        label: "Services",
        description: "Embedded PDM, PMM, and PAL",
        href: "/solutions/fractional-operators",
      },
      {
        label: "GTM & Ops",
        description: "PRM and PCM automation",
        href: "/solutions/systems-ops",
      },
    ],
  },
  { id: "about", label: "About", href: "/about" },
  {
    id: "partners",
    label: "Partners",
    href: "/partners",
    children: [
      {
        label: "Cloud Hyperscalers",
        description: "AWS, Azure, and Google Cloud",
        href: "/partners?view=cloud-marketplaces",
      },
      {
        label: "Strategic Alliances",
        description: "Specialized tools and delivery networks",
        href: "/partners?view=strategic-alliances",
      },
    ],
  },
  { id: "resources", label: "Resources", href: "/resources" },
  { id: "careers", label: "Careers", href: "/careers" },
  { id: "contact", label: "Contact", href: "/contact" },
  { id: "support", label: "Support", href: "/support" },
];

/** Dropdown parents that only toggle their menu instead of navigating. */
export const TOGGLE_ONLY_NAV_IDS = new Set(["partners"]);

/**
 * Saved header links keep their order; default items the saved config predates
 * (e.g. Support) are appended so older configs never drop a menu entry.
 */
export function mergeNavLinks(saved?: NavLinkItem[] | null): NavLinkItem[] {
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_NAV_LINKS;
  const defaults = new Map(DEFAULT_NAV_LINKS.map((l) => [l.id, l]));
  const merged = saved.map((link) => {
    const fallback = defaults.get(link.id);
    return {
      ...fallback,
      ...link,
      children: link.children ?? fallback?.children,
    } as NavLinkItem;
  });
  const seen = new Set(merged.map((l) => l.id));
  for (const link of DEFAULT_NAV_LINKS) {
    if (!seen.has(link.id)) merged.push(link);
  }
  return merged;
}

export function resolveNavLinks(config?: GlobalHeaderConfig | null): NavLinkItem[] {
  return mergeNavLinks(config?.navLinks).filter((l) => !l.hidden && l.label.trim());
}

export function isNavHrefActive(pathname: string, href: string): boolean {
  const path = href.split(/[?#]/)[0];
  if (!path || /^https?:/i.test(path)) return false;
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function isNavItemActive(pathname: string, link: NavLinkItem): boolean {
  return (
    isNavHrefActive(pathname, link.href) ||
    (link.children ?? []).some((c: NavChildLink) => isNavHrefActive(pathname, c.href))
  );
}

export function isExternalHref(href: string): boolean {
  return /^https?:/i.test(href);
}
