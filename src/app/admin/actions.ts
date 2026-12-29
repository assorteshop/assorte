"use server";

import { toPriceRow } from "@/lib/sale-price";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { parseArticleForm } from "@/lib/article-schema";
import { parseSettingsForm } from "@/lib/settings-schema";
import { plainTextOf, sanitizeRichText } from "@/lib/rich-text";
import { ORDER_STATUSES } from "@/lib/order-message";
import { listPath, newSortOrders, parseQuickPrice } from "@/lib/admin-products";
import { parseVinylInfo } from "@/lib/vinyl";
import { parseSupplyForm } from "@/lib/product-supply";
import { parseVideoForm } from "@/lib/product-video";
import { adSection, bannersKey, parseBannersForm } from "@/lib/section-banners";
import { categories, decades, groupsOf, hasDecade, hasSubsections, subsectionLabels, typesOf } from "@/lib/categories";
import { moveInOrder, moveToPosition, orderValue, type MoveDir } from "@/lib/featured-order";
import { createSupabaseServer, requireAdmin } from "@/lib/supabase-server";

export type FormState = { error: string | null };

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Введіть email і пароль." };

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Невірний email або пароль." };

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { error: "Цей акаунт не має доступу до адмінки." };
  }
  redirect("/admin/products");
}

export async function logout() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hexPattern = /^#[0-9a-fA-F]{6}$/;

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const id = text("id");
  const name = text("name");
  const slug = text("slug");
  const tagline = text("tagline");
  const descriptionHtml = sanitizeRichText(String(formData.get("description") ?? ""));
  const description = plainTextOf(descriptionHtml) ? descriptionHtml : "";
  const badge = text("badge");
  const article = text("article").toUpperCase();
  const variantLabel = text("variant_label");
  const category = text("category");
  const price = Number(text("price_uah"));
  const saleText = text("sale_price_uah");
  const sale = saleText ? Number(saleText) : null;
  // «Порядок» is set by dragging in the «Товари» list. A new variant brings its sibling's number
  // (stays next to it); any other new product goes to the end of its category.
  const sortText = text("sort_order");
  const sortOrder = sortText ? Number(sortText) : null;

  if (!name || name.length > 200) return { error: "Вкажіть назву (до 200 символів)." };
  if (!slugPattern.test(slug) || slug.length > 80) {
    return { error: "Адреса сторінки: лише малі латинські літери, цифри та дефіси." };
  }
  if (!categories.some((c) => c.slug === category)) return { error: "Оберіть категорію." };
  // «Час», «Звук», «Дотик»: the sub-section is required, and the «type» too where the section has types.
  const sub = hasSubsections(category);
  const audience = sub ? text("audience") : "";
  const types = typesOf(category, text("audience"));
  const subtype = sub && types.length ? text("subtype") : "";
  const labels = subsectionLabels(category);
  if (sub && !groupsOf(category).some((g) => g.slug === audience)) return { error: `Оберіть «${labels.group}».` };
  if (sub && types.length && !types.some((t) => t.slug === subtype)) return { error: `Оберіть «${labels.type}».` };
  const decade = hasDecade(category, audience) ? text("decade") : "";
  if (decade && !decades.some((d) => d.slug === decade)) return { error: "Оберіть «Епоху» зі списку." };
  const vinylParsed = hasDecade(category, audience) ? parseVinylInfo((k) => text(`vinyl_${k}`)) : { value: null };
  if ("error" in vinylParsed) return { error: vinylParsed.error };
  const videoParsed = parseVideoForm(text);
  if ("error" in videoParsed) return { error: videoParsed.error };
  const supplyParsed = parseSupplyForm(text);
  if ("error" in supplyParsed) return { error: supplyParsed.error };
  if (!Number.isInteger(price) || price < 0 || price > 1_000_000) {
    return { error: "Ціна має бути цілим числом у гривнях." };
  }
  if (sale !== null && (!Number.isInteger(sale) || sale < 0)) {
    return { error: "Ціна зі знижкою має бути цілим числом у гривнях." };
  }
  const prices = toPriceRow(price, sale);
  if ("error" in prices) return { error: prices.error };
  if (sortOrder !== null && !Number.isInteger(sortOrder)) return { error: "Порядок має бути цілим числом." };
  if (article.length > 40 || variantLabel.length > 40) {
    return { error: "Артикул і варіант: до 40 символів." };
  }
  if (badge.length > 30 || tagline.length > 200 || plainTextOf(description).length > 5000 || description.length > 12000) {
    return { error: "Один із текстів задовгий." };
  }

  const colors = text("colors")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (colors.some((c) => !hexPattern.test(c))) {
    return { error: "Кольори вказуйте у форматі #171717 через кому." };
  }

  let images: string[];
  try {
    const parsed = JSON.parse(text("images") || "[]");
    if (!Array.isArray(parsed) || parsed.length > 10) throw new Error("bad");
    images = parsed.map(String);
    if (images.some((u) => u.length > 500 || !(u.startsWith("https://") || u.startsWith("/")))) {
      throw new Error("bad");
    }
  } catch {
    return { error: "Не вдалося прочитати список фото." };
  }

  let specs: { name: string; value: string }[];
  try {
    const parsed = JSON.parse(text("specs") || "[]");
    if (!Array.isArray(parsed) || parsed.length > 45) throw new Error("bad");
    specs = parsed
      .map((r: { name?: unknown; value?: unknown }) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() }))
      .filter((r) => r.name || r.value);
    if (specs.some((r) => !r.name || !r.value || r.name.length > 80 || r.value.length > 300)) {
      return { error: "Характеристики: у кожному рядку потрібні і назва, і значення (до 80 і 300 символів)." };
    }
  } catch {
    return { error: "Не вдалося прочитати характеристики." };
  }

  const row = {
    name,
    slug,
    specs,
    tagline,
    description: description || null,
    price_uah: prices.price_uah,
    old_price_uah: prices.old_price_uah,
    badge: badge || null,
    category,
    audience: audience || null,
    subtype: subtype || null,
    decade: decade || null,
    vinyl: vinylParsed.value,
    video: videoParsed.value,
    article: article || null,
    variant_label: article ? variantLabel || null : null,
    colors,
    images,
    image_url: images[0] ?? null,
    is_published: formData.get("is_published") === "on",
    is_featured: formData.get("is_featured") === "on",
    mono_parts: formData.get("mono_parts") === "on",
  };

  let placed: { sort_order?: number } = {};
  if (!id) {
    if (sortOrder !== null) placed = { sort_order: sortOrder };
    else {
      const { data: last } = await supabase
        .from("products")
        .select("sort_order")
        .eq("category", category)
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      placed = { sort_order: (last?.sort_order ?? 0) + 10 };
    }
  }

  // A product newly marked as popular goes to the end of the slider; unmarking removes it.
  let featuredOrder: number | null | undefined;
  if (!row.is_featured) {
    featuredOrder = null;
  } else {
    const { data: current } = id
      ? await supabase.from("products").select("featured_order").eq("id", id).maybeSingle()
      : { data: null };
    if (current?.featured_order == null) {
      const { data: last } = await supabase
        .from("products")
        .select("featured_order")
        .not("featured_order", "is", null)
        .order("featured_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      featuredOrder = (last?.featured_order ?? 0) + 10;
    }
  }
  const saved = { ...row, ...placed, ...(featuredOrder === undefined ? {} : { featured_order: featuredOrder }) };

  const { data: savedRow, error } = id
    ? await supabase.from("products").update(saved).eq("id", id).select("id").maybeSingle()
    : await supabase.from("products").insert(saved).select("id").maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return {
        error: error.message.includes("products_article_variant_key")
          ? "У цього артикулу вже є такий варіант."
          : "Товар з такою адресою сторінки вже існує.",
      };
    }
    console.error("[assorte] saveProduct failed:", error.message);
    return { error: "Не вдалося зберегти. Перевірте поля й спробуйте ще раз." };
  }

  // «Закупівля» lives in its own admin-only table; all fields empty removes the row.
  const productId = savedRow?.id ?? id;
  if (productId) {
    const { error: supplyError } = supplyParsed.value
      ? await supabase
          .from("product_supply")
          .upsert({ product_id: productId, ...supplyParsed.value, updated_at: new Date().toISOString() })
      : await supabase.from("product_supply").delete().eq("product_id", productId);
    if (supplyError) {
      console.error("[assorte] saveProduct supply failed:", supplyError.message);
      return { error: "Товар збережено, але «Закупівлю» — ні. Перевірте, що виконано SQL migration-product-supply.sql." };
    }
  }

  updateTag("products");
  redirect(listPath(formData.get("back")));
}

export type QuickResult = { error: string } | { ok: true; price_uah?: number; old_price_uah?: number | null };

/** «Товари» list: change the price (and sale price) without opening the product. */
export async function quickSetPrice(id: string, regular: string, sale: string): Promise<QuickResult> {
  const { supabase } = await requireAdmin();
  const row = parseQuickPrice(regular, sale);
  if ("error" in row) return { error: row.error };
  const { error } = await supabase.from("products").update(row).eq("id", id);
  if (error) {
    console.error("[assorte] quickSetPrice failed:", error.message);
    return { error: "Не вдалося зберегти ціну. Спробуйте ще раз." };
  }
  updateTag("products");
  return { ok: true, ...row };
}

/** «Товари» list: publish or hide a product without opening it. */
export async function quickSetPublished(id: string, published: boolean): Promise<QuickResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("products").update({ is_published: published }).eq("id", id);
  if (error) {
    console.error("[assorte] quickSetPublished failed:", error.message);
    return { error: "Не вдалося змінити. Спробуйте ще раз." };
  }
  updateTag("products");
  return { ok: true };
}

/** «Товари» list: save the order the owner dragged the products into (ids in the new order). */
export async function reorderProducts(ids: string[]): Promise<QuickResult & { orders?: { id: string; sort_order: number }[] }> {
  const { supabase } = await requireAdmin();
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000) return { error: "Порожній список." };
  const { data, error } = await supabase.from("products").select("id, sort_order").in("id", ids);
  if (error || !data) return { error: "Не вдалося зберегти порядок. Спробуйте ще раз." };
  let changes: { id: string; sort_order: number }[];
  try {
    changes = newSortOrders(data as { id: string; sort_order: number }[], ids);
  } catch {
    return { error: "Список змінився. Оновіть сторінку й спробуйте ще раз." };
  }
  const results = await Promise.all(
    changes.map((c) => supabase.from("products").update({ sort_order: c.sort_order }).eq("id", c.id)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    console.error("[assorte] reorderProducts failed:", failed.error.message);
    return { error: "Частину порядку не збережено. Оновіть сторінку й перевірте." };
  }
  updateTag("products");
  return { ok: true, orders: changes };
}

export async function moveFeatured(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const rawDir = String(formData.get("dir") ?? "");
  const dir: MoveDir = rawDir === "up" || rawDir === "top" || rawDir === "bottom" ? rawDir : "down";
  const pos = formData.get("pos");

  const { data } = await supabase
    .from("products")
    .select("id")
    .eq("is_featured", true)
    .order("featured_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });
  const ids = (data ?? []).map((p) => p.id as string);
  const next = pos !== null ? moveToPosition(ids, id, Number(pos)) : moveInOrder(ids, id, dir);
  if (next === ids) redirect("/admin/featured");

  await Promise.all(
    next.map((productId, i) => supabase.from("products").update({ featured_order: orderValue(i) }).eq("id", productId)),
  );
  updateTag("products");
  redirect("/admin/featured");
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("products").delete().eq("id", id);
    updateTag("products");
  }
  redirect(listPath(formData.get("back")));
}

const orderStatuses: string[] = ORDER_STATUSES.map((s) => s.id);

export async function setOrderStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (id && orderStatuses.includes(status)) {
    await supabase.from("orders").update({ status }).eq("id", id);
  }
  redirect("/admin/orders");
}


const urlOk = (u: string) => u.startsWith("https://") || u.startsWith("/");

export async function saveArticle(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();

  const parsed = parseArticleForm(formData);
  if (!parsed.ok) return { error: parsed.error };
  const a = parsed.data;

  let publishedAt: string | null = null;
  if (id) {
    const { data: current } = await supabase.from("articles").select("published_at").eq("id", id).maybeSingle();
    publishedAt = current?.published_at ?? null;
  }
  if (a.is_published && !publishedAt) publishedAt = new Date().toISOString();

  const row = {
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    body: a.body,
    seo_title: a.seo_title,
    meta_description: a.meta_description,
    title_accent: a.title_accent,
    eyebrow: a.eyebrow,
    category_slug: a.category_slug,
    cover_url: a.cover_url,
    cover_alt: a.cover_alt,
    faq: a.faq,
    sources: a.sources,
    primary_product_id: a.primary_product_id,
    related_slugs: a.related,
    is_published: a.is_published,
    published_at: publishedAt,
    updated_at: new Date().toISOString(),
  };

  let articleId = id;
  if (id) {
    const { error } = await supabase.from("articles").update(row).eq("id", id);
    if (error) return saveArticleError(error);
  } else {
    const { data, error } = await supabase.from("articles").insert(row).select("id").single();
    if (error || !data) return saveArticleError(error);
    articleId = data.id;
  }

  // Founder-only note, kept in a table the public API cannot read.
  const { error: noteError } = await supabase
    .from("article_private")
    .upsert({ article_id: articleId, target_query: a.target_query });
  if (noteError) console.error("[assorte] article note failed:", noteError.message);

  updateTag("articles");
  redirect("/admin/articles");
}

function saveArticleError(error: { code?: string; message: string } | null): FormState {
  if (error?.code === "23505") return { error: "Стаття з такою адресою сторінки вже існує." };
  console.error("[assorte] saveArticle failed:", error?.message);
  return { error: "Не вдалося зберегти. Перевірте поля й спробуйте ще раз." };
}

export async function deleteArticle(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("articles").delete().eq("id", id);
    updateTag("articles");
  }
  redirect("/admin/articles");
}

export async function saveBanner(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const slot = Number(text("slot"));
  const eyebrow = text("eyebrow");
  const title = text("title");
  const body = text("body");
  const buttonLabel = text("button_label");
  const href = text("href");
  const image = text("image_url");
  const tone = text("tone");
  const articleId = text("article_id");
  const fromArticle = articleId !== "";

  if (![1, 2, 3].includes(slot)) return { error: "Невідомий блок." };
  if (fromArticle && !/^[0-9a-f-]{36}$/i.test(articleId)) return { error: "Оберіть статтю зі списку." };
  if (!fromArticle && (!title || title.length > 120)) return { error: "Заголовок: до 120 символів." };
  if (title.length > 120) return { error: "Заголовок: до 120 символів." };
  if (eyebrow.length > 80 || body.length > 200 || buttonLabel.length > 30) {
    return { error: "Один із текстів задовгий." };
  }
  if (!buttonLabel) return { error: "Вкажіть текст кнопки." };
  if (!fromArticle && (!urlOk(href) || href.length > 300)) return { error: "Посилання має починатися з / або https://" };
  if (image && (!urlOk(image) || image.length > 500)) return { error: "Некоректне посилання на фото." };
  if (tone !== "light" && tone !== "red") return { error: "Оберіть колір блоку." };

  const { error } = await supabase.from("home_banners").upsert({
    slot,
    eyebrow,
    title: title || "Стаття",
    body: body || null,
    button_label: buttonLabel,
    href: fromArticle ? "/blog" : href,
    article_id: fromArticle ? articleId : null,
    image_url: image || null,
    tone,
    is_active: formData.get("is_active") === "on",
  });
  if (error) {
    console.error("[assorte] saveBanner failed:", error.message);
    return { error: "Не вдалося зберегти." };
  }
  updateTag("banners");
  return { error: null };
}


const reviewStatuses = ["pending", "approved", "hidden"];

export async function setReviewStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (id && reviewStatuses.includes(status)) {
    await supabase.from("product_reviews").update({ status }).eq("id", id);
    updateTag("reviews");
  }
  redirect("/admin/reviews");
}

export async function deleteReview(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("product_reviews").delete().eq("id", id);
    updateTag("reviews");
  }
  redirect("/admin/reviews");
}


/** The advertising places of a section page (src/lib/section-banners.ts). */
export async function saveSectionBanners(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const section = adSection(String(formData.get("category") ?? ""));
  if (!section) return { error: "Невідомий розділ." };
  const parsed = parseBannersForm(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: bannersKey(section), value: JSON.stringify(parsed.value), updated_at: new Date().toISOString() });
  if (error) {
    console.error("[assorte] saveSectionBanners failed:", error.message);
    return { error: "Не вдалося зберегти. Перевірте, що виконано SQL для банерів." };
  }
  updateTag("settings");
  return { error: null };
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const parsed = parseSettingsForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const rows = Object.entries(parsed.data).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from("site_settings").upsert(rows);
  if (error) {
    console.error("[assorte] saveSettings failed:", error.message);
    return { error: "Не вдалося зберегти. Перевірте, що виконано SQL для налаштувань." };
  }
  updateTag("settings");
  return { error: null };
}
