import type { CSSProperties } from "react";
import { PHOTOS } from "@/content/photos";

/**
 * مكان صورة من التصميم.
 * الصورة نفسها تُحدَّد في content/photos.ts حسب id — لا داخل الصفحة.
 * - بدون src: يظهر المربع بلون الهوية ووصف الصورة المطلوبة.
 * - مع src: تظهر الصورة الحقيقية بنفس المقاس والزوايا.
 */
export function PhotoSlot({
  id,
  label,
  src,
  style,
  className,
}: {
  id?: string;
  label: string;
  src?: string;
  style?: CSSProperties;
  className?: string;
}) {
  const file = src || (id ? PHOTOS[id]?.src : "");
  if (file) {
    return (
      <img
        src={file}
        alt={label.replace(/^صورة:?\s*/, "")}
        className={className}
        loading="lazy"
        decoding="async"
        style={{ ...style, objectFit: "cover", display: "block" }}
      />
    );
  }
  return (
    <div className={className} data-picture-slot data-photo-id={id} role="img" aria-label={label} style={style}>
      {label}
    </div>
  );
}
