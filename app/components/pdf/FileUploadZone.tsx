"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  FileText,
  Image as ImageIcon,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { filterPdfFiles, formatFileSize } from "../../lib/files";
import { PdfThumbnail } from "./PdfThumbnail";
import { StepLabel } from "./StepLabel";

const PDF_ACCEPT = "application/pdf,.pdf";

interface FileUploadZoneProps {
  files: ReadonlyArray<File>;
  multiple?: boolean;
  label: string;
  hint?: string;
  accept?: string;
  chooseLabel?: string;
  filterFiles?: (files: Iterable<File>) => File[];
  onFiles: (files: File[]) => void;
  onRemove: (index: number) => void;
  onClear?: () => void;
  onMove?: (index: number, delta: -1 | 1) => void;
  previews?: boolean;
  disabled?: boolean;
}

export function FileUploadZone({
  files,
  multiple = false,
  label,
  hint,
  accept = PDF_ACCEPT,
  chooseLabel,
  filterFiles = filterPdfFiles,
  onFiles,
  onRemove,
  onClear,
  onMove,
  previews = false,
  disabled = false,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const EmptyIcon = accept.includes("image") ? ImageIcon : FileText;
  const isPdfZone = accept === PDF_ACCEPT;
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  const handleSelect = useCallback(
    (list: FileList | null) => {
      if (!list || disabled) return;
      const valid = filterFiles(list);
      if (valid.length > 0) onFiles(multiple ? valid : valid.slice(0, 1));
      if (inputRef.current) inputRef.current.value = "";
    },
    [filterFiles, multiple, onFiles, disabled],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      setDragging(false);
      handleSelect(event.dataTransfer.files);
    },
    [handleSelect],
  );

  const openFileDialog = () => inputRef.current?.click();

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0"
      data-dragging={dragging || undefined}
      onDragEnter={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <StepLabel step={1} done={files.length > 0} legend>
        {multiple ? "Add files" : "Add a file"}
      </StepLabel>
      <input
        ref={inputRef}
        type="file"
        name="files"
        autoComplete="off"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        onChange={(event) => handleSelect(event.target.files)}
        aria-label={label}
      />

      {files.length > 0 ? (
        <div
          className={cn(
            "flex w-full flex-col gap-2 rounded-xl border border-dashed border-transparent transition-colors",
            dragging && "stripes-accent border-primary bg-accent/50",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm text-muted-foreground tabular-nums">
              {files.length} {files.length === 1 ? "file" : "files"} ·{" "}
              {formatFileSize(totalSize)}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={openFileDialog}>
                <Upload
                  data-icon="inline-start"
                  className="-ms-0.5 size-3.5 opacity-60"
                  aria-hidden="true"
                />
                {multiple ? "Add files" : "Replace"}
              </Button>
              {onClear ? (
                <Button variant="outline" size="sm" onClick={onClear}>
                  <Trash2
                    data-icon="inline-start"
                    className="-ms-0.5 size-3.5 opacity-60"
                    aria-hidden="true"
                  />
                  Remove all
                </Button>
              ) : null}
            </div>
          </div>

          <ul className="w-full space-y-1.5">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}-${file.size}`}
                className="flex animate-rise-in items-center justify-between gap-2 rounded-lg border border-border bg-background p-2 pe-1.5"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="flex aspect-square size-10 shrink-0 items-center justify-center overflow-hidden rounded border border-border">
                    {previews ? (
                      <PdfThumbnail
                        file={file}
                        className="w-7 rounded-none border-0"
                      />
                    ) : (
                      <FileText className="size-4 opacity-60" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p
                      className="truncate text-[13px] font-medium"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground tabular-nums">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {onMove && index > 0 ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => onMove(index, -1)}
                      aria-label={`Move ${file.name} up`}
                    >
                      <ArrowUp aria-hidden="true" />
                    </Button>
                  ) : null}
                  {onMove && index < files.length - 1 ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => onMove(index, 1)}
                      aria-label={`Move ${file.name} down`}
                    >
                      <ArrowDown aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => onRemove(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <button
          type="button"
          className={cn(
            "stripes flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-muted-foreground/70 px-4 py-5 text-center outline-none transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
            dragging && "stripes-accent border-primary bg-accent/50",
          )}
          onClick={openFileDialog}
        >
          <EmptyIcon
            className="size-6 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="font-heading text-lg italic leading-snug text-balance">
            {label}
          </span>
          <span className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-input bg-popover px-3 text-sm font-medium shadow-xs/5">
            <Upload className="-ms-1 size-4 opacity-60" aria-hidden="true" />
            {chooseLabel ??
              `Select ${isPdfZone ? "PDF" : "File"}${multiple ? "s" : ""}`}
          </span>
          <span className="max-w-md text-[13px] leading-normal text-pretty text-muted-foreground">
            {hint ? `${hint.replace(/\.$/, "")}. ` : ""}Files stay on this
            device.
          </span>
        </button>
      )}
    </fieldset>
  );
}
