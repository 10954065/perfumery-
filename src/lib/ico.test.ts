import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { packIco } from "./ico";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** A stand-in PNG: the signature, then a marker byte that tells images apart. */
function fakePng(marker: number, length: number): Uint8Array {
  const bytes = new Uint8Array(length).fill(marker);
  bytes.set(PNG_SIGNATURE);
  return bytes;
}

interface IcoEntry {
  width: number;
  height: number;
  planes: number;
  bitCount: number;
  bytes: number;
  offset: number;
}

/** Reads an .ico directory: a 6 byte header, then a 16 byte entry per image. */
function readIco(ico: Uint8Array): { reserved: number; type: number; entries: IcoEntry[] } {
  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  const count = view.getUint16(4, true);
  const entries = Array.from({ length: count }, (_, i) => {
    const at = 6 + i * 16;
    return {
      width: view.getUint8(at) || 256,
      height: view.getUint8(at + 1) || 256,
      planes: view.getUint16(at + 4, true),
      bitCount: view.getUint16(at + 6, true),
      bytes: view.getUint32(at + 8, true),
      offset: view.getUint32(at + 12, true),
    };
  });
  return { reserved: view.getUint16(0, true), type: view.getUint16(2, true), entries };
}

describe("ico", () => {
  it("writes an icon directory, then each PNG where its entry points", () => {
    const small = fakePng(1, 20);
    const large = fakePng(2, 30);
    const ico = packIco([
      { size: 16, png: small },
      { size: 32, png: large },
    ]);

    const { reserved, type, entries } = readIco(ico);
    expect(reserved).toBe(0);
    expect(type).toBe(1);
    expect(entries).toEqual([
      { width: 16, height: 16, planes: 1, bitCount: 32, bytes: 20, offset: 38 },
      { width: 32, height: 32, planes: 1, bitCount: 32, bytes: 30, offset: 58 },
    ]);
    expect(ico.slice(38, 58)).toEqual(small);
    expect(ico.slice(58, 88)).toEqual(large);
    expect(ico.byteLength).toBe(88);
  });

  it("records a 256 pixel image as size 0, as the format requires", () => {
    const ico = packIco([{ size: 256, png: fakePng(3, 12) }]);
    expect([ico[6], ico[7]]).toEqual([0, 0]);
  });

  it("refuses an empty icon and sizes the format cannot hold", () => {
    expect(() => packIco([])).toThrow(/at least one image/);
    expect(() => packIco([{ size: 0, png: fakePng(4, 12) }])).toThrow(/between 1 and 256/);
    expect(() => packIco([{ size: 257, png: fakePng(4, 12) }])).toThrow(/between 1 and 256/);
    expect(() => packIco([{ size: 15.5, png: fakePng(4, 12) }])).toThrow(/between 1 and 256/);
  });

  it("refuses data that is not a PNG", () => {
    expect(() => packIco([{ size: 16, png: new Uint8Array([1, 2, 3]) }])).toThrow(/not a PNG/);
  });

  it("ships a favicon holding the seal as PNGs at 16, 32 and 48 pixels (run npm run icons)", () => {
    const favicon = new Uint8Array(readFileSync("src/app/favicon.ico"));
    const { entries } = readIco(favicon);
    expect(entries.map((entry) => entry.width)).toEqual([16, 32, 48]);
    for (const entry of entries) {
      expect([...favicon.slice(entry.offset, entry.offset + 8)]).toEqual(PNG_SIGNATURE);
    }
  });
});
