"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { removeUnusedPhotos } from "@/app/admin/(panel)/photos/actions";
import { megabytes } from "@/lib/unused-photos";

type Total = { count: number; size: number };

export function CleanPhotos({ all, unused, folders }: { all: Total; unused: Total; folders: (Total & { folder: string })[] }) {
  const router = useRouter();
  const [removed, setRemoved] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const clean = async () => {
    if (!confirm(`Видалити назавжди ${unused.count} фото (${megabytes(unused.size)})? Повернути їх буде неможливо.`)) return;
    setBusy(true);
    setError("");
    let done = 0;
    setRemoved(0);
    try {
      // In parts, so each request stays short. Every part is checked again on the server.
      for (;;) {
        const r = await removeUnusedPhotos();
        if ("error" in r) {
          setError(r.error);
          break;
        }
        done += r.removed;
        setRemoved(done);
        if (r.left <= 0 || r.removed === 0) break;
      }
    } catch {
      setError("Зв’язок перервався. Оновіть сторінку і натисніть ще раз: видалення продовжиться.");
    }
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="mt-6 rounded-[6px] bg-white p-6">
      <p className="text-[15px]">Усього у сховищі: {all.count} фото, {megabytes(all.size)}</p>
      <p className="mt-1 text-[20px]">
        Зайві: <strong className="font-medium text-red">{unused.count} фото, {megabytes(unused.size)}</strong>
      </p>
      {unused.count > 0 && (
        <>
          <button
            type="button"
            onClick={clean}
            disabled={busy}
            className="mt-5 rounded-[4px] bg-red px-5 py-3 text-[14px] font-medium text-white disabled:opacity-60"
          >
            {busy ? "Видаляю, не закривайте сторінку…" : "Прибрати зайві фото"}
          </button>
          <details className="mt-5 text-[13px]">
            <summary className="cursor-pointer text-muted">Від яких товарів ці фото ({folders.length})</summary>
            <ul className="mt-3 max-h-[360px] space-y-1 overflow-y-auto">
              {folders.map((f) => (
                <li key={f.folder} className="flex justify-between gap-4">
                  <span className="min-w-0 truncate">{f.folder}</span>
                  <span className="shrink-0 text-muted">{f.count} фото · {megabytes(f.size)}</span>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
      <p aria-live="polite" className="mt-4 text-[14px]">
        {removed !== null && `Видалено: ${removed} фото${busy ? "…" : "."}`}
        {removed === null && unused.count === 0 && "Зайвих фото немає."}
      </p>
      {error && <p role="alert" className="mt-2 text-[14px] text-red">{error}</p>}
    </div>
  );
}
