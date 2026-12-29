"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { apiUpload, ApiError, resolveAssetUrl } from "@/lib/api";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  multiple?: boolean;
}

const libraryImages = [
  { src: "/images/images.jpg", label: "Chilli and garlic" },
  { src: "/images/images1.jpg", label: "Spread collection" },
  { src: "/images/images2.jpg", label: "Chocolate whisk" },
  { src: "/images/images4.jpg", label: "Chocolate stack" },
  { src: "/images/powder.jpg", label: "Red chilli powder" },
  { src: "/images/pistacchiospread.jpg", label: "Pistachio spread" },
  { src: "/images/nutella.jpg", label: "Nutella" },
  { src: "/images/hazelnutspread.jpg", label: "Hazelnut spread" },
  { src: "/images/Biscoffspread.jpg", label: "Biscoff spread" },
];

export function ImageUploader({ images, onChange, multiple = false }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const { url } = await apiUpload(file);
        uploaded.push(url);
      }
      onChange(multiple ? [...images, ...uploaded] : uploaded.slice(0, 1));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeAt(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function selectLibraryImage(src: string) {
    if (multiple) {
      if (!images.includes(src)) onChange([...images, src]);
    } else {
      onChange([src]);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((src, index) => (
          <div key={src} className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#d8e8e5]">
            <Image src={resolveAssetUrl(src)} alt="" fill className="object-cover" unoptimized />
            <button
              type="button"
              onClick={() => removeAt(index)}
              className="absolute right-0 top-0 rounded-bl-md bg-black/60 px-1.5 text-xs text-white"
            >
              ✕
            </button>
          </div>
        ))}
        {(multiple || images.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-20 w-20 items-center justify-center rounded-xl border border-dashed border-[#a6d0c8] bg-[#f4faf8] text-xs font-semibold text-[#0f766e] hover:border-[#0f766e] disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "+ Add"}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="mt-5">
        <p className="admin-label">Choose from added images</p>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {libraryImages.map(({ src, label }) => {
            const selected = images.includes(src);
            return (
              <button key={src} type="button" onClick={() => selectLibraryImage(src)} aria-pressed={selected} className={`overflow-hidden rounded-xl border bg-white text-left transition hover:border-[#0f766e] ${selected ? "border-[#0f766e] ring-2 ring-[#0f766e]/20" : "border-[#d8e8e5]"}`}>
                <span className="relative block aspect-square w-full bg-[#f4faf8]"><Image src={src} alt="" fill sizes="(max-width: 640px) 45vw, 150px" className="object-cover" /></span>
                <span className="block px-2 py-2 text-xs font-medium text-[#183735]">{label}{selected ? " ✓" : ""}</span>
              </button>
            );
          })}
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
