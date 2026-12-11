/** One image for an .ico file: a square PNG and its side in pixels. */
export interface IcoImage {
  size: number;
  png: Uint8Array;
}

const HEADER_BYTES = 6;
const ENTRY_BYTES = 16;
const MAX_SIDE = 256;
const ICON_TYPE = 1;
const BITS_PER_PIXEL = 32;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function isPng(bytes: Uint8Array): boolean {
  return PNG_SIGNATURE.every((byte, i) => bytes[i] === byte);
}

function assertPackable(images: readonly IcoImage[]): void {
  if (images.length === 0) throw new Error("An icon needs at least one image.");
  for (const { size, png } of images) {
    if (!Number.isInteger(size) || size < 1 || size > MAX_SIDE) {
      throw new Error(`Icon sides must be whole pixels between 1 and ${MAX_SIDE}, got ${size}.`);
    }
    if (!isPng(png)) throw new Error(`The ${size}px image is not a PNG.`);
  }
}

/**
 * Packs square PNGs into one .ico file, the format browsers ask for at /favicon.ico.
 * Layout: a 6 byte header, a 16 byte directory entry per image, then the PNGs in order.
 */
export function packIco(images: readonly IcoImage[]): Uint8Array {
  assertPackable(images);

  const directoryBytes = HEADER_BYTES + ENTRY_BYTES * images.length;
  const offsets = images.reduce<number[]>(
    (starts, image, i) => [...starts, i === 0 ? directoryBytes : starts[i - 1] + images[i - 1].png.byteLength],
    [],
  );
  const totalBytes = offsets[offsets.length - 1] + images[images.length - 1].png.byteLength;

  const ico = new Uint8Array(totalBytes);
  const view = new DataView(ico.buffer);
  view.setUint16(2, ICON_TYPE, true);
  view.setUint16(4, images.length, true);

  images.forEach(({ size, png }, i) => {
    const entry = HEADER_BYTES + i * ENTRY_BYTES;
    // A side of 256 does not fit in a byte; the format writes it as 0.
    const side = size === MAX_SIDE ? 0 : size;
    view.setUint8(entry, side);
    view.setUint8(entry + 1, side);
    view.setUint16(entry + 4, 1, true); // colour planes
    view.setUint16(entry + 6, BITS_PER_PIXEL, true);
    view.setUint32(entry + 8, png.byteLength, true);
    view.setUint32(entry + 12, offsets[i], true);
    ico.set(png, offsets[i]);
  });
  return ico;
}
