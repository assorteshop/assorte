"use server";

import { requireAdmin } from "@/lib/supabase-server";
import { removeUnusedBatch } from "@/lib/unused-photos-server";

export async function removeUnusedPhotos(): Promise<{ removed: number; left: number } | { error: string }> {
  const { supabase } = await requireAdmin();
  try {
    return await removeUnusedBatch(supabase);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Щось пішло не так. Спробуйте ще раз." };
  }
}
