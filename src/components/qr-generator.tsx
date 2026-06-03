"use client";

import { useCallback, useRef, useState } from "react";
import QRCode from "qrcode";
import { z } from "zod";
import { cn } from "@/lib/utils";

// Validate at the boundary: accept a URL, tolerate a missing protocol.
// We don't lean on z.url()/new URL() alone — browsers percent-encode spaces and
// accept junk hosts like "foo bar!!", so we add deterministic host checks.
const urlSchema = z
  .string()
  .trim()
  .min(1, "Enter a URL to generate a code")
  .refine((value) => !/\s/.test(value), "URLs can't contain spaces")
  .transform((value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`))
  .pipe(z.string().url("That doesn't look like a valid URL"))
  .refine((value) => {
    try {
      const { hostname } = new URL(value);
      // Require a dotted domain (example.com) or an explicit localhost.
      return hostname === "localhost" || /^[^\s.]+(\.[^\s.]+)+$/.test(hostname);
    } catch {
      return false;
    }
  }, "That doesn't look like a valid URL");

const SIZE = 512;

export function QrGenerator() {
  const [input, setInput] = useState("");
  const [encoded, setEncoded] = useState<string | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const generate = useCallback(async () => {
    const parsed = urlSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid URL");
      setEncoded(null);
      setDataUrl(null);
      return;
    }

    try {
      const png = await QRCode.toDataURL(parsed.data, {
        width: SIZE,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark: "#0a0a0a", light: "#ffffff" },
      });
      setError(null);
      setEncoded(parsed.data);
      setDataUrl(png);
    } catch {
      setError("Could not generate the QR code. Try a different URL.");
    }
  }, [input]);

  const download = useCallback(() => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    try {
      a.download = `qr-${new URL(encoded ?? "").hostname || "code"}.png`;
    } catch {
      a.download = "qr-code.png";
    }
    a.click();
  }, [dataUrl, encoded]);

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void generate();
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="url" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          URL
        </label>
        <div className="flex gap-2">
          <input
            id="url"
            ref={inputRef}
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="example.com"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={cn(
              "flex-1 rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition",
              "placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-900/10",
              "dark:bg-zinc-900 dark:text-zinc-100",
              error
                ? "border-red-400 focus:border-red-500"
                : "border-zinc-300 focus:border-zinc-900 dark:border-zinc-700 dark:focus:border-zinc-400",
            )}
          />
          <button
            type="submit"
            className={cn(
              "shrink-0 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition",
              "hover:bg-zinc-700 active:scale-[0.98] dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200",
            )}
          >
            Generate
          </button>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      {dataUrl && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800">
            {/* Using a plain img: the QR is a generated data URL, not an optimizable asset. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl} alt="Generated QR code" width={256} height={256} className="h-64 w-64" />
          </div>
          <p className="max-w-full truncate text-center text-xs text-zinc-500" title={encoded ?? ""}>
            {encoded}
          </p>
          <button
            onClick={download}
            className={cn(
              "rounded-lg border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 transition",
              "hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800",
            )}
          >
            Download PNG
          </button>
        </div>
      )}
    </div>
  );
}
