import Link from "next/link";
import { CleanPhotos } from "@/components/admin/CleanPhotos";
import { requireAdmin } from "@/lib/supabase-server";
import { byFolder, KEEP_DAYS, totalSize } from "@/lib/unused-photos";
import { scanPhotos } from "@/lib/unused-photos-server";

export default async function AdminPhotos() {
  const { supabase } = await requireAdmin();
  const result = await scanPhotos(supabase).catch((e: unknown) => (e instanceof Error ? e.message : "Невідома помилка"));

  return (
    <>
      <Link href="/admin/products" className="text-[13px] text-muted hover:text-red">← До списку товарів</Link>
      <h1 className="mt-3 text-[28px]">Зайві фото</h1>
      <p className="mt-2 max-w-[640px] text-[14px] text-muted">
        Фото, яких немає в жодному товарі, статті чи блоці на головній. Чернетки теж враховано. Фото, завантажені за останні {KEEP_DAYS} днів,
        сюди не потрапляють.
      </p>
      {typeof result === "string" ? (
        <p role="alert" className="mt-6 rounded-[6px] bg-white px-4 py-6 text-red">{result} Нічого не видалено.</p>
      ) : (
        <CleanPhotos
          all={{ count: result.files.length, size: totalSize(result.files) }}
          unused={{ count: result.unused.length, size: totalSize(result.unused) }}
          folders={byFolder(result.unused)}
        />
      )}
    </>
  );
}
