"use client";

import Image from "next/image";
import { useState } from "react";
import type { Sponsor } from "@/data/sponsor-directory";
import styles from "./sponsors.module.css";

export function SponsorLogo({ sponsor, name, missing, decorative = false, eager = false }: {
  sponsor: Sponsor;
  name: string;
  missing: string;
  decorative?: boolean;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const { localLogoPath, width, height, backing } = sponsor;
  if (!localLogoPath || !width || !height || failed) {
    return <span className={styles.mark} data-fallback="true" aria-hidden={decorative || undefined}>
      <span>{name}</span>{!decorative && <span className="sr-only"> · {missing}</span>}
    </span>;
  }
  return <span className={styles.mark} data-backing={backing}>
    <Image src={localLogoPath} alt={decorative ? "" : name} width={width} height={height}
      loading={eager ? "eager" : undefined} unoptimized onError={() => setFailed(true)} />
  </span>;
}
