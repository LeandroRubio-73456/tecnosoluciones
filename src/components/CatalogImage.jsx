import { Package } from "lucide-react";
import { useState } from "react";
import { normalizeImageUrl } from "../data/catalogImport.js";

function CatalogImage({
  src,
  alt,
  width,
  height,
  fit = "cover",
  position = "center",
  FallbackIcon = Package,
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const imageUrl = normalizeImageUrl(src);
  const aspectRatio = width && height ? `${width} / ${height}` : undefined;
  const className = `catalog-image-frame ${fit === "contain" ? "is-contain" : ""}`;

  if (!imageUrl || failedSrc === imageUrl) {
    return (
      <div
        className={`${className} catalog-image-fallback`}
        style={{ aspectRatio }}
      >
        <FallbackIcon aria-hidden="true" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <div className={className} style={{ aspectRatio }}>
      <img
        src={imageUrl}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        sizes="(min-width: 64rem) 18rem, (min-width: 40rem) 45vw, 90vw"
        style={{ objectPosition: position || "center" }}
        onError={() => setFailedSrc(imageUrl)}
      />
    </div>
  );
}

export default CatalogImage;
