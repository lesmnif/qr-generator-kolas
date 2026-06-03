import { QrGenerator } from "@/components/qr-generator";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Lifetime QR Generator
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          Paste a URL and get a QR code that encodes it directly — no redirects,
          no tracking, no expiry. It works forever.
        </p>
      </div>

      <QrGenerator />

      <p className="mt-12 max-w-sm text-center text-xs text-zinc-400 dark:text-zinc-600">
        The link is baked straight into the code, so it never relies on a server
        staying online. Scan it in 10 years and it still points where you set it.
      </p>
    </main>
  );
}
