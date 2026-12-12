import { statSync } from "node:fs";
import { join } from "node:path";

export function localAssetExists(path: string) {
  return statSync(join(process.cwd(), "public", path), { throwIfNoEntry: false })?.isFile() ?? false;
}
