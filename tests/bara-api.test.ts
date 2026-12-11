import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
// @ts-ignore berkas browser tanpa deklarasi tipe
import { jumlahBara, pudarKeAtas, pengaruhKursor } from "../public/bara-api.js";

describe("Bara api latar seluruh beranda", () => {
  it("jumlah bara mengikuti luas tetapi dijepit", () => {
    expect(jumlahBara(700, 330)).toBe(44);
    expect(jumlahBara(1920, 1080)).toBe(64);
    expect(jumlahBara(200, 200)).toBe(16);
  });

  it("ponsel mendapat bara lebih sedikit walau viewport-nya tinggi", () => {
    expect(jumlahBara(390, 900)).toBeLessThanOrEqual(30);
    expect(jumlahBara(390, 900)).toBeLessThan(jumlahBara(1100, 760));
  });

  it("bara memudar ke atas dan penuh di bagian bawah", () => {
    expect(pudarKeAtas(0, 700)).toBe(0);
    expect(pudarKeAtas(122.5, 700)).toBeCloseTo(0.5);
    expect(pudarKeAtas(700, 700)).toBe(1);
    expect(pudarKeAtas(10, 0)).toBe(0);
  });

  it("pengaruh kursor habis pada radius 130px", () => {
    expect(pengaruhKursor(0)).toBe(1);
    expect(pengaruhKursor(65)).toBeCloseTo(0.5);
    expect(pengaruhKursor(130)).toBe(0);
    expect(pengaruhKursor(400)).toBe(0);
  });

  it("hanya dimuat sekali di beranda, fixed sepenuh viewport tanpa kotak hero", () => {
    const index = readFileSync(new URL("../src/index.tsx", import.meta.url), "utf8");
    const layout = readFileSync(new URL("../src/components/Layout.tsx", import.meta.url), "utf8");
    expect(index.split("bara-api.js").length - 1).toBe(1);
    expect(layout).not.toContain("bara-api");
    expect(index).toContain('id="bara-api-latar" aria-hidden="true"');
    expect(index).toContain("fixed inset-0 -z-10 h-full w-full pointer-events-none");
    // Canvas di luar kolom max-w-6xl yang dulu memotong pendaran jadi kotak,
    // dan tidak lagi memakai mask bawah hero.
    expect(index.indexOf("bara-api-latar")).toBeLessThan(index.indexOf('class="max-w-6xl mx-auto px-6"'));
    expect(index).not.toContain("bara-api-hero");
    expect(index).not.toContain("black 78%, transparent 100%");
    expect(index.indexOf("bara-api-latar")).toBeLessThan(index.indexOf("ferilee.webp"));
  });

  it("menghormati gerak minimum dan berhenti saat tidak terlihat", () => {
    const skrip = readFileSync(new URL("../public/bara-api.js", import.meta.url), "utf8");
    expect(skrip).toContain("prefers-reduced-motion: reduce");
    expect(skrip).toContain("document.hidden");
    expect(skrip).not.toContain("IntersectionObserver");
    expect(skrip).toContain("kejadian.clientX");
    expect(skrip).not.toContain("fillRect(0, 0, lebar, tinggi)");
  });

  it("cache service worker dinaikkan agar pengunjung lama mendapat latar baru", () => {
    const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
    expect(sw).toContain("ferilee-cache-v4");
    expect(sw).toContain("'/static/bara-api.js'");
  });
});
