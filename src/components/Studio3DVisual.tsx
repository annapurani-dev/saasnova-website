import Image from "next/image";

const STUDIO_FEATHER_MASK =
  "radial-gradient(ellipse 52% 50% at 50% 50%, #000 62%, rgba(0,0,0,0.85) 78%, transparent 96%)";

export interface Studio3DVisualProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

/** Box-free Studio-3D render seamlessly blended onto light site backdrops. */
export default function Studio3DVisual({
  src,
  alt,
  sizes = "(max-width: 640px) 120px, 180px",
  className = "w-36 h-32",
  priority = false,
}: Studio3DVisualProps) {
  return (
    <div
      className={`group relative flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        loading={priority ? undefined : "lazy"}
        priority={priority}
        className="object-contain mix-blend-multiply scale-[1.12] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.18]"
        style={{
          maskImage: STUDIO_FEATHER_MASK,
          WebkitMaskImage: STUDIO_FEATHER_MASK,
        }}
      />
    </div>
  );
}
