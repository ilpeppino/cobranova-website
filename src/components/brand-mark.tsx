import Image from "next/image";
import { brandLogo } from "@/cinematic/assets";
import { projectConfig } from "@/config/cinematic";
import { boardPackage } from "@/members/board-package";
import { localAssetExists } from "@/config/local-assets";

export function BrandMark() {
  if (!boardPackage && !localAssetExists(brandLogo)) return <span className="wordmark">{projectConfig.name}</span>;
  return <Image className="brand-mark" src={brandLogo} alt={projectConfig.name} width={230} height={256} unoptimized />;
}
