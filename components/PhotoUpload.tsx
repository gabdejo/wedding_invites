"use client";

import { useCallback, useEffect, useState } from "react";
import { Upload } from "tus-js-client";
import { supabase } from "@/lib/supabase";
import type { SiteContent } from "@/content/types";

const PAGE = 30;
// Needs the Supabase Pro plan. Keep in sync with supabase/add_photos.sql.
const MAX_VIDEO = 1000 * 1024 * 1024;
const VIDEO_EXT: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
const font = { fontFamily: "var(--font-body)" };
const bucket = () => supabase.storage.from("wedding-photos");
const url = (path: string) => bucket().getPublicUrl(path).data.publicUrl;

// Re-encode as JPEG, longest side <= max. Also strips EXIF (including GPS).
async function resize(file: File, max: number) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise<Blob>((ok, fail) =>
    canvas.toBlob((b) => (b ? ok(b) : fail(new Error("encode"))), "image/jpeg", 0.82)
  );
}

async function upload(path: string, blob: Blob) {
  const { error } = await bucket().upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw error;
}

// Videos go up in chunks and retry after a dropped connection.
// ponytail: no resume after closing the page; the guest picks the video again.
function uploadResumable(path: string, file: File, onPercent: (p: number) => void) {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
  return new Promise<void>((ok, fail) =>
    new Upload(file, {
      endpoint: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/upload/resumable`,
      headers: { authorization: `Bearer ${key}`, apikey: key },
      chunkSize: 6 * 1024 * 1024, // Supabase requires exactly 6 MB
      retryDelays: [0, 3000, 5000, 10000, 20000],
      uploadDataDuringCreation: true,
      storeFingerprintForResuming: false,
      metadata: { bucketName: "wedding-photos", objectName: path, contentType: file.type, cacheControl: "31536000" },
      onProgress: (sent, total) => onPercent(Math.floor((sent / total) * 100)),
      onSuccess: () => ok(),
      onError: fail,
    }).start()
  );
}

export default function PhotoUpload({ content }: { content: SiteContent["photos"] }) {
  const [names, setNames] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      bucket()
        .list("full", { limit, sortBy: { column: "name", order: "desc" } })
        .then(({ data, error }) => {
          if (error) setError(content.loadError);
          else setNames(data.map((f) => f.name).filter((n) => /\.(jpg|mp4|mov|webm)$/.test(n)));
        }),
    [limit, content]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function send(files: File[]) {
    setError("");
    let failed = 0;
    let tooBig = 0;
    for (const [i, file] of files.entries()) {
      const label = `${content.uploading} ${i + 1}/${files.length}`;
      setProgress(label);
      const video = file.type.startsWith("video/");
      if (video && file.size > MAX_VIDEO) {
        tooBig++;
        continue;
      }
      try {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        if (video) {
          const ext = VIDEO_EXT[file.type];
          if (!ext) throw new Error("format");
          await uploadResumable(`full/${id}.${ext}`, file, (p) => setProgress(`${label} · ${p}%`));
        } else {
          // Thumb first: the gallery lists full/, so a listed photo always has its thumb.
          await upload(`thumb/${id}.jpg`, await resize(file, 400));
          await upload(`full/${id}.jpg`, await resize(file, 2000));
        }
      } catch {
        failed++;
      }
    }
    setProgress("");
    setError(
      [failed && `${content.uploadError} (${failed}/${files.length})`, tooBig && `${content.tooBig} (${tooBig})`]
        .filter(Boolean)
        .join(" ")
    );
    load();
  }

  return (
    <main className="min-h-screen bg-[#faf8f4] px-6 pb-16 pt-14 text-center" style={font}>
      <p className="text-xs uppercase tracking-[0.3em] text-[#9a8066]">Sol & Gabriel</p>
      <h1 className="mt-3 text-4xl font-light text-[#2c2c2c]" style={{ fontFamily: "var(--font-heading)" }}>
        {content.heading}
      </h1>
      <div className="mx-auto mt-5 h-px w-12 bg-[#c9a96e]" />
      <p className="mt-5 text-sm text-[#7a7a7a]">{content.intro}</p>

      <label className="mt-6 inline-block cursor-pointer rounded-sm bg-[#5D7B9F] px-8 py-3 text-sm uppercase tracking-wider text-white focus-within:ring-2 focus-within:ring-[#9BAED4] focus-within:ring-offset-2">
        {progress || content.button}
        <input
          type="file"
          accept="image/*,video/mp4,video/quicktime,video/webm"
          multiple
          disabled={!!progress}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) send(files);
          }}
        />
      </label>
      <p className="mx-auto mt-3 max-w-xs text-xs text-[#9a8066]">{content.waitHint}</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}

      <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-1 sm:grid-cols-4">
        {names.map((n) => (
          <li key={n}>
            {n.endsWith(".jpg") ? (
              <a href={url(`full/${n}`)} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- already resized in the browser */}
                <img src={url(`thumb/${n}`)} alt={content.photoAlt} loading="lazy" className="aspect-square w-full object-cover" />
              </a>
            ) : (
              // #t=0.1 makes the browser show a first frame while only preloading metadata.
              <video src={`${url(`full/${n}`)}#t=0.1`} aria-label={content.videoAlt} controls playsInline preload="metadata" className="aspect-square w-full bg-black object-contain" />
            )}
          </li>
        ))}
      </ul>
      {names.length === limit && (
        <button onClick={() => setLimit(limit + PAGE)} className="mt-6 text-sm text-[#5D7B9F] underline">
          {content.more}
        </button>
      )}
    </main>
  );
}
