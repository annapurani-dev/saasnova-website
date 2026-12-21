"use client";

import { useId } from "react";

interface ExecutionWorkstreamVisualProps {
  index: 0 | 1 | 2;
  active?: boolean;
  className?: string;
}

/**
 * Shared isometric 3D SVG visuals for Stage 3 workstreams:
 * 0 = Portals & Paperwork, 1 = Cloud Sales Reps, 2 = Private Offers.
 */
export default function ExecutionWorkstreamVisual({
  index,
  active = false,
  className = "w-[164px] max-w-full h-[128px] block",
}: ExecutionWorkstreamVisualProps) {
  const uid = useId().replace(/:/g, "");
  const activeClass = active
    ? "-translate-y-1 scale-[1.06] drop-shadow-[0_12px_20px_rgba(0,139,248,0.22)]"
    : "";

  if (index === 0) {
    return (
      <svg
        viewBox="0 0 180 144"
        fill="none"
        aria-hidden="true"
        className={`${className} ${activeClass}`}
      >
        <defs>
          <filter id={`${uid}-bA`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`${uid}-sA`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <linearGradient id={`${uid}-swA`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#B8C7DB" />
          </linearGradient>
          <linearGradient id={`${uid}-stA`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCEEFF" />
          </linearGradient>
          <linearGradient id={`${uid}-teA`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id={`${uid}-tfA`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFF6FF" />
          </linearGradient>
          <radialGradient id={`${uid}-obA`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="45%" stopColor="#008BF8" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>
          <radialGradient id={`${uid}-opA`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F9A8D4" />
            <stop offset="45%" stopColor="#FA0F9C" />
            <stop offset="100%" stopColor="#9D174D" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="64" r="34" fill="#38BDF8" opacity="0.28" filter={`url(#${uid}-bA)`} />
        <circle cx="122" cy="64" r="30" fill="#FA0F9C" opacity="0.20" filter={`url(#${uid}-bA)`} />
        <ellipse cx="90" cy="118" rx="58" ry="16" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sA)`} />
        <path
          d="M 32 93 Q 32 98 38 101 L 83 122 Q 90 125 97 122 L 142 101 Q 148 98 148 93 L 148 104 Q 148 109 142 112 L 97 133 Q 90 136 83 133 L 38 112 Q 32 109 32 104 Z"
          fill={`url(#${uid}-swA)`}
          stroke="#CBD5E1"
          strokeWidth="0.8"
        />
        <path
          d="M 38 85 L 83 64 Q 90 61 97 64 L 142 85 Q 149 89 142 94 L 97 115 Q 90 118 83 115 L 38 94 Q 31 89 38 85 Z"
          fill={`url(#${uid}-stA)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <path
          d="M 34 96 L 83 119 Q 90 122 97 119 L 146 96"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.95"
        />
        <ellipse cx="86" cy="91" rx="34" ry="10" fill="#0F172A" opacity="0.13" filter={`url(#${uid}-sA)`} />
        <path
          d="M 48 76 L 48 28 Q 48 23 53 21 L 99 10 Q 104 9 104 14 L 104 62 Q 104 67 99 69 L 53 80 Q 48 81 48 76 Z"
          transform="translate(5, 3)"
          fill={`url(#${uid}-teA)`}
        />
        <path
          d="M 48 76 L 48 28 Q 48 23 53 21 L 99 10 Q 104 9 104 14 L 104 62 Q 104 67 99 69 L 53 80 Q 48 81 48 76 Z"
          fill={`url(#${uid}-tfA)`}
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        <path d="M 48 33 L 48 28 Q 48 23 53 21 L 99 10 Q 104 9 104 14 L 104 20 L 48 33 Z" fill="#0F1923" />
        <circle cx="56" cy="26" r="1.9" fill="#FA0F9C" />
        <circle cx="62" cy="24.5" r="1.9" fill="#38BDF8" />
        <path d="M 56 42 L 88 34" stroke="#008BF8" strokeWidth="4" strokeLinecap="round" />
        <path d="M 56 51 L 84 44" stroke="#BAE6FD" strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M 74 90 L 74 44 Q 74 39 79 37 L 122 25 Q 127 24 127 29 L 127 75 Q 127 80 122 82 L 79 94 Q 74 95 74 90 Z"
          transform="translate(5, 3.5)"
          fill="#94A3B8"
          opacity="0.65"
        />
        <path
          d="M 74 90 L 74 44 Q 74 39 79 37 L 122 25 Q 127 24 127 29 L 127 75 Q 127 80 122 82 L 79 94 Q 74 95 74 90 Z"
          fill="#FFFFFF"
          stroke="#7DD3FC"
          strokeWidth="1.5"
        />
        <circle cx="85" cy="52" r="4.5" fill={`url(#${uid}-obA)`} />
        <path d="M 83 52 L 84.5 53.5 L 87.2 50.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 94 49.5 L 118 42.5" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="85" cy="65" r="4.5" fill={`url(#${uid}-obA)`} />
        <path d="M 83 65 L 84.5 66.5 L 87.2 63.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 94 62.5 L 114 56.5" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="85" cy="78" r="4.5" fill={`url(#${uid}-opA)`} />
        <path d="M 83 78 L 84.5 79.5 L 87.2 76.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 94 75.5 L 117 68.5" stroke="#FBCFE8" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="126" cy="79" r="13" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sA)`} />
        <circle cx="124" cy="76" r="12.5" fill={`url(#${uid}-obA)`} stroke="#FFFFFF" strokeWidth="1.6" />
        <ellipse cx="120" cy="70" rx="4.5" ry="2.2" transform="rotate(-25 120 70)" fill="#FFFFFF" opacity="0.55" />
        <path d="M 118.5 76 L 122.2 79.6 L 129.5 72.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg
        viewBox="0 0 180 144"
        fill="none"
        aria-hidden="true"
        className={`${className} ${activeClass}`}
      >
        <defs>
          <filter id={`${uid}-bB`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`${uid}-sB`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <linearGradient id={`${uid}-swB`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#B8C7DB" />
          </linearGradient>
          <linearGradient id={`${uid}-stB`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCEEFF" />
          </linearGradient>
          <radialGradient id={`${uid}-clB`} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </radialGradient>
          <radialGradient id={`${uid}-bbB`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="50%" stopColor="#008BF8" />
            <stop offset="100%" stopColor="#075985" />
          </radialGradient>
          <radialGradient id={`${uid}-bpB`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#F9A8D4" />
            <stop offset="50%" stopColor="#FA0F9C" />
            <stop offset="100%" stopColor="#831843" />
          </radialGradient>
          <linearGradient id={`${uid}-brB`} gradientUnits="userSpaceOnUse" x1="58" y1="54" x2="122" y2="54">
            <stop offset="0%" stopColor="#008BF8" />
            <stop offset="100%" stopColor="#FA0F9C" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="64" r="34" fill="#38BDF8" opacity="0.26" filter={`url(#${uid}-bB)`} />
        <circle cx="120" cy="66" r="32" fill="#FA0F9C" opacity="0.22" filter={`url(#${uid}-bB)`} />
        <ellipse cx="90" cy="118" rx="58" ry="16" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sB)`} />
        <path
          d="M 32 93 Q 32 98 38 101 L 83 122 Q 90 125 97 122 L 142 101 Q 148 98 148 93 L 148 104 Q 148 109 142 112 L 97 133 Q 90 136 83 133 L 38 112 Q 32 109 32 104 Z"
          fill={`url(#${uid}-swB)`}
          stroke="#CBD5E1"
          strokeWidth="0.8"
        />
        <path
          d="M 38 85 L 83 64 Q 90 61 97 64 L 142 85 Q 149 89 142 94 L 97 115 Q 90 118 83 115 L 38 94 Q 31 89 38 85 Z"
          fill={`url(#${uid}-stB)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <path d="M 34 96 L 83 119 Q 90 122 97 119 L 146 96" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.95" />
        <ellipse cx="62" cy="94" rx="15" ry="5.5" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sB)`} />
        <ellipse cx="118" cy="94" rx="15" ry="5.5" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sB)`} />
        <g>
          <ellipse cx="90" cy="40" rx="34" ry="8" fill="#0284C7" opacity="0.12" filter={`url(#${uid}-sB)`} />
          <circle cx="74" cy="30" r="13" fill={`url(#${uid}-clB)`} />
          <circle cx="91" cy="24" r="17" fill={`url(#${uid}-clB)`} />
          <circle cx="108" cy="31" r="12" fill={`url(#${uid}-clB)`} />
          <rect x="64" y="29" width="53" height="14" rx="7" fill={`url(#${uid}-clB)`} />
          <ellipse cx="87" cy="14" rx="8" ry="3.5" fill="#FFFFFF" opacity="0.75" />
        </g>
        <path d="M 62 62 C 74 42, 106 42, 118 62" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
        <path d="M 62 62 C 74 42, 106 42, 118 62" stroke={`url(#${uid}-brB)`} strokeWidth="4" strokeLinecap="round" />
        <circle cx="90" cy="49" r="9.5" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.4" />
        <circle cx="86" cy="49" r="1.8" fill="#008BF8" />
        <circle cx="90" cy="49" r="1.8" fill="#FA0F9C" />
        <circle cx="94" cy="49" r="1.8" fill="#008BF8" />
        <path d="M 46 93 C 46 77, 52 72, 62 72 C 72 72, 78 77, 78 93 Q 62 99 46 93 Z" fill={`url(#${uid}-bbB)`} stroke="#FFFFFF" strokeWidth="1.4" />
        <circle cx="62" cy="59" r="10.5" fill={`url(#${uid}-bbB)`} stroke="#FFFFFF" strokeWidth="1.5" />
        <ellipse cx="58.5" cy="54.5" rx="3.8" ry="2" transform="rotate(-25 58.5 54.5)" fill="#FFFFFF" opacity="0.55" />
        <path d="M 102 93 C 102 77, 108 72, 118 72 C 128 72, 134 77, 134 93 Q 118 99 102 93 Z" fill={`url(#${uid}-bpB)`} stroke="#FFFFFF" strokeWidth="1.4" />
        <circle cx="118" cy="59" r="10.5" fill={`url(#${uid}-bpB)`} stroke="#FFFFFF" strokeWidth="1.5" />
        <ellipse cx="114.5" cy="54.5" rx="3.8" ry="2" transform="rotate(-25 114.5 54.5)" fill="#FFFFFF" opacity="0.55" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 144"
      fill="none"
      aria-hidden="true"
      className={`${className} ${activeClass}`}
    >
      <defs>
        <filter id={`${uid}-bC`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${uid}-sC`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <linearGradient id={`${uid}-swC`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#B8C7DB" />
        </linearGradient>
        <linearGradient id={`${uid}-stC`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCEEFF" />
        </linearGradient>
        <linearGradient id={`${uid}-gtC`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-gsC`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <radialGradient id={`${uid}-spC`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F9A8D4" />
          <stop offset="45%" stopColor="#FA0F9C" />
          <stop offset="100%" stopColor="#9D174D" />
        </radialGradient>
      </defs>
      <circle cx="62" cy="64" r="32" fill="#38BDF8" opacity="0.26" filter={`url(#${uid}-bC)`} />
      <circle cx="120" cy="62" r="34" fill="#FA0F9C" opacity="0.24" filter={`url(#${uid}-bC)`} />
      <ellipse cx="90" cy="118" rx="58" ry="16" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sC)`} />
      <path
        d="M 32 93 Q 32 98 38 101 L 83 122 Q 90 125 97 122 L 142 101 Q 148 98 148 93 L 148 104 Q 148 109 142 112 L 97 133 Q 90 136 83 133 L 38 112 Q 32 109 32 104 Z"
        fill={`url(#${uid}-swC)`}
        stroke="#CBD5E1"
        strokeWidth="0.8"
      />
      <path
        d="M 38 85 L 83 64 Q 90 61 97 64 L 142 85 Q 149 89 142 94 L 97 115 Q 90 118 83 115 L 38 94 Q 31 89 38 85 Z"
        fill={`url(#${uid}-stC)`}
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <path d="M 34 96 L 83 119 Q 90 122 97 119 L 146 96" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.95" />
      <ellipse cx="86" cy="88" rx="34" ry="12" fill="#0F172A" opacity="0.14" filter={`url(#${uid}-sC)`} />
      <path d="M 103 22 L 121 14 L 139 22 L 121 30 Z" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />
      <path d="M 103 22 L 121 30 V 74 L 103 66 Z" fill="#F8FAFC" stroke="#93C5FD" strokeWidth="1.2" />
      <path d="M 121 30 L 139 22 V 66 L 121 74 Z" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="1.2" />
      <path d="M 108 34 L 116 37.5 V 45 L 108 41.5 Z" fill="#38BDF8" />
      <path d="M 108 47 L 116 50.5 V 58 L 108 54.5 Z" fill="#008BF8" />
      <path d="M 126 37.5 L 134 34 V 41.5 L 126 45 Z" fill="#38BDF8" />
      <path d="M 126 50.5 L 134 47 V 54.5 L 126 58 Z" fill="#008BF8" />
      <path d="M 45 77 L 83 59 L 117 75 L 79 93 Z" transform="translate(0, 4)" fill="#94A3B8" opacity="0.65" />
      <path d="M 45 77 L 83 59 L 117 75 L 79 93 Z" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.5" />
      <path d="M 60 75 L 84 64" stroke="#008BF8" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 68 81 L 96 68" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 76 86 L 102 74" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 96 87 V 94 A 13 5.2 0 0 0 122 94 V 87 Z" fill={`url(#${uid}-gsC)`} />
      <ellipse cx="109" cy="87" rx="13" ry="5.2" fill={`url(#${uid}-gtC)`} stroke="#FEF9C3" strokeWidth="1" />
      <path d="M 96 81 V 87 A 13 5.2 0 0 0 122 87 V 81 Z" fill={`url(#${uid}-gsC)`} />
      <ellipse cx="109" cy="81" rx="13" ry="5.2" fill={`url(#${uid}-gtC)`} stroke="#FEF9C3" strokeWidth="1" />
      <path d="M 96 75 V 81 A 13 5.2 0 0 0 122 81 V 75 Z" fill={`url(#${uid}-gsC)`} />
      <ellipse cx="109" cy="75" rx="13" ry="5.2" fill={`url(#${uid}-gtC)`} stroke="#FEF9C3" strokeWidth="1.1" />
      <text x="109" y="77.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="900" fill="#FFFFFF">
        $
      </text>
      <circle cx="72" cy="54" r="13.5" fill="#0F172A" opacity="0.16" filter={`url(#${uid}-sC)`} />
      <circle cx="70" cy="51" r="13" fill={`url(#${uid}-spC)`} stroke="#FFFFFF" strokeWidth="1.6" />
      <ellipse cx="66" cy="45" rx="4.5" ry="2.2" transform="rotate(-25 66 45)" fill="#FFFFFF" opacity="0.55" />
      <path d="M 64.5 51 L 68.2 54.6 L 75.5 47.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
