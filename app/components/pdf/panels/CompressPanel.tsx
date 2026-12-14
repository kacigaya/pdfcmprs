"use client";

import { Button } from "@/components/ui/button";
import { useFileList } from "../../../features/pdf/hooks/useFiles";
import type { ToolPanelProps } from "../../../features/pdf/registry";
import {
  compressPdf,
  type CompressionLevel,
} from "../../../features/pdf/services/compress";
import { FileUploadZone } from "../FileUploadZone";
import { OptionsForm, useOptions, type OptionField } from "../OptionsForm";
import { StepLabel } from "../StepLabel";
import { createStoredZip } from "../../../lib/zip";

// Module scope so useOptions keeps a stable defaults memo across renders.
const COMPRESSION_FIELDS: ReadonlyArray<OptionField> = [
  {
    kind: "choice",
    name: "level",
    label: "Compression level",
    default: "balanced",
    options: [
      {
        label: "Lossless",
        value: "lossless",
        description:
          "No quality change. Rewrites the file structure only, so savings are small.",
      },
      {
        label: "Light",
        value: "light",
        description: "Images near 300 dpi. Good for printing.",
      },
      {
        label: "Balanced",
        value: "balanced",
        description: "Images near 150 dpi. Good for email and screens.",
      },
      {
        label: "Aggressive",
        value: "aggressive",
        description: "Images near 72 dpi. Smallest file; images look softer.",
      },
    ],
  },
];

function formatPercent(ratio: number): string {
  return `${Math.max(0, Math.round(ratio * 100))}%`;
}

export default function CompressPanel({ run }: ToolPanelProps) {
  const slot = useFileList(run.reset);
  const options = useOptions(COMPRESSION_FIELDS);
  const level = options.values.level as CompressionLevel;
  const count = slot.files.length;

  async function handleRun() {
    if (count === 0) {
      run.fail("Add a PDF file first.");
      return;
    }
    await run.run(async (report) => {
      const outputs = [];
      for (let index = 0; index < slot.files.length; index += 1) {
        const out = await compressPdf(slot.files[index], level);
        outputs.push(out);
        report(((index + 1) / slot.files.length) * 95);
      }
      const sizes = outputs.map((out, index) => ({
        name: slot.files[index].name,
        before: out.originalSize,
        after: out.blob.size,
      }));
      if (outputs.length > 1) {
        return {
          blob: createStoredZip(
            await Promise.all(
              outputs.map(async (out) => ({
                filename: out.filename,
                bytes: new Uint8Array(await out.blob.arrayBuffer()),
              })),
            ),
          ),
          filename: "compressed-pdfs.zip",
          description: `${outputs.length} PDFs compressed and packaged as one ZIP.`,
          sizes,
          message: `Compressed ${outputs.length} PDFs.`,
        };
      }
      const out = outputs[0];
      const retry =
        level === "aggressive" ? "" : " Pick a stronger level and run again.";
      return {
        blob: out.blob,
        filename: out.filename,
        description: out.keptOriginal
          ? `This level could not make the file smaller, so the original is kept.${retry}`
          : undefined,
        sizes,
        message: out.keptOriginal
          ? "Compression complete. No size reduction."
          : `Compression complete. ${formatPercent(out.ratio)} smaller.`,
      };
    });
  }

  return (
    <section data-testid="compress-panel">
      <FileUploadZone
        disabled={run.isRunning}
        multiple
        files={slot.files}
        label="Drop your PDFs here"
        hint="Add one PDF, or several for a batch ZIP"
        onFiles={slot.onFiles}
        onRemove={slot.onRemove}
      />

      <StepLabel step={2} className="mt-7 mb-0">
        Choose options
      </StepLabel>
      <OptionsForm
        className="mt-3"
        fields={COMPRESSION_FIELDS}
        values={options.values}
        onChange={options.setValue}
        disabled={run.isRunning}
      />

      <div className="mt-7 border-t border-border pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="lg"
            className="min-w-44 flex-1 sm:flex-none"
            disabled={count === 0 || run.isRunning}
            loading={run.isRunning}
            onClick={handleRun}
            aria-describedby={count === 0 ? "compress-hint" : undefined}
            data-testid="run-compress"
          >
            {run.isRunning
              ? "Compressing…"
              : run.result
                ? "Compress again"
                : count > 1
                  ? `Compress ${count} PDFs`
                  : "Compress PDF"}
          </Button>
          {count > 0 ? (
            <Button
              variant="outline"
              size="lg"
              onClick={slot.onClear}
              disabled={run.isRunning}
            >
              Clear
            </Button>
          ) : null}
        </div>
        {count === 0 ? (
          <p id="compress-hint" className="mt-2 text-sm text-muted-foreground">
            Add a PDF to compress.
          </p>
        ) : null}
      </div>
    </section>
  );
}
