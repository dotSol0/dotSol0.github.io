/* eslint-disable @next/next/no-img-element */
import { withBase } from "@/lib/paths";

/**
 * A card's photo. With no photo set, it shows a quiet placeholder in the
 * theme's colors instead of a broken image.
 */
export function Artwork({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (!src) {
    return (
      <span className={`artwork artwork--empty ${className ?? ""}`} role="img" aria-label={`${alt} (no photo yet)`}>
        <span className="annotation">No photo yet</span>
      </span>
    );
  }
  return <img className={`artwork ${className ?? ""}`} src={withBase(src)} alt={alt} loading="lazy" decoding="async" />;
}
