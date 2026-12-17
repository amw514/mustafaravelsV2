"use client";

import { useRef, useState } from "react";
import { ImageUp, Loader2 } from "lucide-react";
import { getUploadUrl, resolveUploadedFile } from "../actions";

const MAX_MB = 8;

export function ImageField({
  name = "image",
  defaultValue = "",
  required = true,
}: {
  name?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setError(undefined);
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image is larger than ${MAX_MB} MB.`);
    setBusy(true);
    try {
      const url = await getUploadUrl();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      const { storageId } = (await res.json()) as { storageId: string };
      const publicUrl = await resolveUploadedFile(storageId);
      if (!publicUrl) throw new Error("Could not get the file URL");
      setValue(publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-2 text-sm">
      <span>Image</span>
      <div className="flex gap-3">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sand">
          {value && (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
            <img src={value} alt="" className="size-full object-cover" />
          )}
        </div>
        <div className="grid flex-1 content-start gap-2">
          <input
            name={name}
            required={required}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="/images/kaaba.jpg or https://…"
            className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 hover:border-ink disabled:opacity-50"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <ImageUp size={15} />}
              {busy ? "Uploading…" : "Upload photo"}
            </button>
            {error && <span className="text-red-700">{error}</span>}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </div>
      </div>
    </div>
  );
}
