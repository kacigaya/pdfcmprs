import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { compressPdf, ghostscriptCompressionArgs } from "./compress";

describe("ghostscriptCompressionArgs", () => {
  test("maps the three lossy levels to progressively smaller Ghostscript presets", () => {
    expect(ghostscriptCompressionArgs("light")).toContain("-dPDFSETTINGS=/printer");
    expect(ghostscriptCompressionArgs("balanced")).toContain("-dPDFSETTINGS=/ebook");
    expect(ghostscriptCompressionArgs("aggressive")).toContain("-dPDFSETTINGS=/screen");
  });

  test("always writes the output file consumed by the WASM wrapper", () => {
    expect(ghostscriptCompressionArgs("balanced")).toContain("-sOutputFile=out.pdf");
  });
});

describe("compressPdf", () => {
  test("keeps the original when the output would not be smaller", async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    const input = await doc.save({ useObjectStreams: true });
    const out = await compressPdf(new File([input as BlobPart], "tiny.pdf", { type: "application/pdf" }), "lossless");
    expect(out.keptOriginal).toBe(true);
    expect(Array.from(new Uint8Array(await out.blob.arrayBuffer()))).toEqual(Array.from(input));
  });
});
