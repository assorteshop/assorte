"use client";

import { useRef, useState } from "react";
import { VIDEO_MAX_MB, type ProductVideo } from "@/lib/product-video";
import { uploadImage, uploadVideo } from "@/lib/upload";

/** The last frame of a clip as a JPG: usually the product with its name. Also proves the browser can play the file. */
export async function lastFrame(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    const wait = (event: string) =>
      new Promise<void>((ok, fail) => {
        const t = setTimeout(() => fail(new Error("timeout")), 15000);
        v.addEventListener(event, () => (clearTimeout(t), ok()), { once: true });
        v.addEventListener("error", () => (clearTimeout(t), fail(new Error("error"))), { once: true });
      });
    const loaded = wait("loadeddata");
    v.src = url;
    await loaded;
    const seeked = wait("seeked");
    v.currentTime = Math.max(v.duration - 0.15, 0);
    await seeked;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.85));
    if (!blob) throw new Error("blob");
    return new File([blob], "poster.jpg", { type: "image/jpeg" });
  } catch {
    throw new Error("Браузер не може відкрити це відео. Потрібен MP4 з кодеком H.264.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

// «Рекламне відео»: the clip, its still picture and the price drawn inside it (src/lib/product-video.ts).
export function VideoFields({ video, folder, onBusy }: { video?: ProductVideo | null; folder: string; onBusy: (busy: boolean) => void }) {
  const [clip, setClip] = useState<{ url: string; poster: string | null } | null>(video ?? null);
  const [price, setPrice] = useState(video?.price != null ? String(video.price) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLFieldSetElement>(null);

  const add = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const movie = files.find((f) => f.type.startsWith("video/"));
    const picture = files.find((f) => f.type.startsWith("image/"));
    setError("");
    if (!movie && !clip) return setError("Оберіть відео MP4.");
    setBusy(true);
    onBusy(true);
    try {
      const frame = movie ? await lastFrame(movie) : null;
      const url = movie ? await uploadVideo(movie, folder) : clip!.url;
      const poster = picture ?? frame;
      setClip({ url, poster: poster ? await uploadImage(poster, folder) : null });
      if (movie) {
        // The price the customer pays now: the sale price, or the regular one.
        const form = box.current?.form;
        const value = (name: string) => (form?.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
        setPrice(value("sale_price_uah") || value("price_uah"));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не вдалося завантажити відео.");
    }
    setBusy(false);
    onBusy(false);
  };

  return (
    <fieldset ref={box}>
      <legend className="text-[15px]">Рекламне відео (необовʼязково)</legend>
      <p className="mt-1 text-[12px] text-muted">
        Грає замість фото у «Популярних товарах» і стоїть другим у галереї товару. Квадрат 720×720, 8–10 секунд, MP4, до {VIDEO_MAX_MB} МБ, без звуку.
        Заставку можна вибрати разом із відео, інакше візьметься останній кадр.
      </p>
      <input type="hidden" name="video_url" value={clip?.url ?? ""} />
      <input type="hidden" name="video_poster" value={clip?.poster ?? ""} />
      {clip && (
        <div className="mt-3 flex flex-wrap items-start gap-5">
          <video key={clip.url} src={clip.url} poster={clip.poster ?? undefined} muted loop playsInline controls preload="none" className="size-44 rounded-[4px] border border-line bg-white object-cover" />
          <div className="max-w-[360px] flex-1">
            <label className="block text-[13px]">
              Ціна, намальована у відео, грн
              <input
                name="video_price"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Порожньо — ціни у відео немає"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-line bg-white px-4 text-[14px]"
              />
              <span className="mt-1 block text-[12px] text-muted">
                Якщо ціна товару зміниться, відео сховається і знову буде фото, щоб не показувати стару ціну. Немає ціни у відео — очистіть поле.
              </span>
            </label>
            <button type="button" onClick={() => setClip(null)} className="mt-3 text-[12px] text-red underline underline-offset-4">
              Прибрати відео
            </button>
          </div>
        </div>
      )}
      <label className="mt-4 inline-block cursor-pointer rounded-[4px] border border-graphite px-5 py-3 text-[14px]">
        {busy ? "Завантажуємо…" : clip ? "Замінити відео або заставку" : "+ Завантажити відео"}
        <input
          type="file"
          accept="video/mp4,image/jpeg,image/webp,image/png"
          multiple
          disabled={busy}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>
      <p role="alert" className="mt-2 min-h-5 text-[13px] text-red">{error}</p>
    </fieldset>
  );
}
