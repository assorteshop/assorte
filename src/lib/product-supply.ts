// «Закупівля»: where a product is bought — supplier, the supplier's own code, link, barcode and buy price.
// Kept in its own admin-only table (supabase/migration-product-supply.sql), never shown on the site.

export type ProductSupply = {
  supplier?: string | null;
  supplier_sku?: string | null;
  supplier_url?: string | null;
  barcode?: string | null;
  buy_price_uah?: number | null;
};

export type SupplyRow = {
  supplier: string | null;
  supplier_sku: string | null;
  supplier_url: string | null;
  barcode: string | null;
  buy_price_uah: number | null;
};

/**
 * Admin form → a product_supply row. Returns the row (null when every field is empty, meaning
 * «delete it») or an error in Ukrainian.
 */
export function parseSupplyForm(get: (name: string) => string): { value: SupplyRow | null } | { error: string } {
  const supplier = get("supply_supplier");
  const sku = get("supply_supplier_sku");
  const url = get("supply_supplier_url");
  const barcode = get("supply_barcode").replace(/[\s-]+/g, "");
  const priceText = get("supply_buy_price_uah");

  if (supplier.length > 80) return { error: "«Постачальник»: до 80 символів." };
  if (sku.length > 80) return { error: "«Артикул постачальника»: до 80 символів." };
  if (url) {
    let ok = false;
    try {
      ok = url.length <= 500 && new URL(url).protocol === "https:";
    } catch {}
    if (!ok) return { error: "Посилання на товар постачальника: повна адреса, що починається з https://." };
  }
  if (barcode && !/^\d{8,14}$/.test(barcode)) return { error: "Штрихкод: від 8 до 14 цифр." };
  let price: number | null = null;
  if (priceText) {
    price = Number(priceText);
    if (!Number.isInteger(price) || price < 0 || price > 1_000_000) {
      return { error: "Ціна закупівлі має бути цілим числом у гривнях." };
    }
  }

  const row: SupplyRow = {
    supplier: supplier || null,
    supplier_sku: sku || null,
    supplier_url: url || null,
    barcode: barcode || null,
    buy_price_uah: price,
  };
  return { value: Object.values(row).some((v) => v !== null) ? row : null };
}
