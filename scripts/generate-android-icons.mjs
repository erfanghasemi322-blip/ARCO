import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetDir = path.join(root, "assets");
const iconPng = path.join(assetDir, "arco-app-icon.png");
const androidRes = path.join(root, "android", "app", "src", "main", "res");

const densities = [
  ["mdpi", 48, 108],
  ["hdpi", 72, 162],
  ["xhdpi", 96, 216],
  ["xxhdpi", 144, 324],
  ["xxxhdpi", 192, 432],
];

for (const [density, iconSize, adaptiveSize] of densities) {
  const dir = path.join(androidRes, `mipmap-${density}`);
  await mkdir(dir, { recursive: true });

  await sharp(iconPng)
    .resize(iconSize, iconSize, { fit: "contain", background: "#050509" })
    .png()
    .toFile(path.join(dir, "ic_launcher.png"));

  await sharp(iconPng)
    .resize(iconSize, iconSize, { fit: "contain", background: "#050509" })
    .png()
    .toFile(path.join(dir, "ic_launcher_round.png"));

  await sharp(iconPng)
    .resize(adaptiveSize, adaptiveSize, { fit: "contain", background: "#050509" })
    .png()
    .toFile(path.join(dir, "ic_launcher_foreground.png"));
}

const adaptiveDir = path.join(androidRes, "mipmap-anydpi-v26");
await mkdir(adaptiveDir, { recursive: true });
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/arco_icon_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>`;
await writeFile(path.join(adaptiveDir, "ic_launcher.xml"), adaptiveXml);
await writeFile(path.join(adaptiveDir, "ic_launcher_round.xml"), adaptiveXml);

const valuesDir = path.join(androidRes, "values");
await mkdir(valuesDir, { recursive: true });
await writeFile(path.join(valuesDir, "arco_icon_colors.xml"), `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="arco_icon_background">#050509</color></resources>`);
console.log("Generated ARCO launcher icons from assets/arco-app-icon.png for all Android densities.");
