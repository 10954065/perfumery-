/**
 * Writes the site icons from the seal drawn in src/lib/seal.ts:
 *   src/app/icon.svg        the tab icon modern browsers use
 *   src/app/favicon.ico     16, 32 and 48px, for everything else
 *   src/app/apple-icon.png  180px, for the iOS home screen
 * Run `npm run icons` after changing the seal; the tests fail until you do.
 * sharp comes with Next, which uses it for image optimisation.
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { packIco } from "../src/lib/ico.ts";
import { appleIconSvg, siteIconSvg } from "../src/lib/seal.ts";

const APP_DIR = new URL("../src/app/", import.meta.url);
const FAVICON_SIZES = [16, 32, 48];
const APPLE_ICON_SIZE = 180;
/** Rendered large (8x the 72 dpi default), then scaled down, for clean edges at small sizes. */
const RENDER_DENSITY = 72 * 8;

async function rasterise(svg: string, size: number): Promise<Uint8Array> {
  const png = await sharp(Buffer.from(svg), { density: RENDER_DENSITY })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Uint8Array(png);
}

async function main(): Promise<void> {
  const tabIcon = siteIconSvg();
  await writeFile(new URL("icon.svg", APP_DIR), tabIcon);

  const favicons = await Promise.all(
    FAVICON_SIZES.map(async (size) => ({ size, png: await rasterise(tabIcon, size) })),
  );
  await writeFile(new URL("favicon.ico", APP_DIR), packIco(favicons));

  await writeFile(new URL("apple-icon.png", APP_DIR), await rasterise(appleIconSvg(), APPLE_ICON_SIZE));
  process.stdout.write("Wrote src/app/icon.svg, favicon.ico and apple-icon.png\n");
}

main().catch((error: unknown) => {
  process.stderr.write(`Could not build the icons: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
