import fs from "fs";
import path from "path";
import type { OriginLayouts } from "@/components/OriginPage";

export function loadOrigin(name: string, locale?: string): OriginLayouts {
  const baseDir = path.join(process.cwd(), "src/content/origin");
  if (locale === "uz") {
    const uzFile = path.join(baseDir, "uz", `${name}.json`);
    if (fs.existsSync(uzFile)) {
      return JSON.parse(fs.readFileSync(uzFile, "utf8")) as OriginLayouts;
    }
  }
  const file = path.join(baseDir, `${name}.json`);
  return JSON.parse(fs.readFileSync(file, "utf8")) as OriginLayouts;
}
