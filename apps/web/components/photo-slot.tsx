import type { CSSProperties } from "react";
import { PHOTOS } from "@/content/photos";

/**
 * مكان صورة من التصميم.
 * الصورة نفسها تُحدَّد في content/photos.ts حسب id — لا داخل الصفحة.
 *
 * المقاس دائمًا يأتي من التصميم (style) لا من الصورة:
 * الإطار له نفس مقاس المربع البنفسجي بالضبط، والصورة تملؤه وتُقصّ من الأطراف (object-fit: cover)،
 * فأي صورة بأي مقاس أو اتجاه تظهر بنفس الشكل دون أن تخرّب الصفحة.
 */
export function PhotoSlot({
  id,
  label,
  src,
  style,
  className,
  focus = "center",
}: {
  id?: string;
  label: string;
  src?: string;
  style?: CSSProperties;
  className?: string;
  /** أي جزء من الصورة يبقى ظاهرًا عند القص، مثل "top" لصور الأشخاص */
  focus?: string;
}) {
  const file = src || (id ? PHOTOS[id]?.src : "");
  const alt = label.replace(/^صورة:?\s*/, "");
  // الشعارات لا تُقصّ: تظهر كاملة داخل الإطار
  const isLogo = label.includes("شعار");
  const entry = (id ? PHOTOS[id] : undefined) as { focus?: string } | undefined;

  if (file) {
    return (
      <div
        className={className}
        data-photo-id={id}
        style={{
          ...style,
          position: style?.position === "absolute" ? "absolute" : "relative",
          overflow: "hidden",
          minWidth: 0,
          padding: 0,
          color: "transparent",
        }}
      >
        <img
          src={file}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{
            position: "absolute",
            inset: isLogo ? "14%" : 0,
            width: isLogo ? "72%" : "100%",
            height: isLogo ? "72%" : "100%",
            objectFit: isLogo ? "contain" : "cover",
            objectPosition: entry?.focus ?? focus,
            display: "block",
          }}
        />
      </div>
    );
  }
  return (
    <div className={className} data-picture-slot data-photo-id={id} role="img" aria-label={label} style={style}>
      {label}
    </div>
  );
}
