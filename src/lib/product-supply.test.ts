import { describe, expect, it } from "vitest";
import { parseSupplyForm } from "./product-supply";

const form = (v: Record<string, string>) => (k: string) => v[k] ?? "";

describe("product supply (admin only)", () => {
  it("keeps the supplier, its code, link, barcode and buy price", () => {
    expect(
      parseSupplyForm(
        form({
          supply_supplier: "Muziker",
          supply_supplier_sku: "1318205",
          supply_supplier_url: "https://www.muziker.ua/system-of-a-down-toxicity",
          supply_barcode: "0 199584 72191 0",
          supply_buy_price_uah: "1529",
        }),
      ),
    ).toEqual({
      value: {
        supplier: "Muziker",
        supplier_sku: "1318205",
        supplier_url: "https://www.muziker.ua/system-of-a-down-toxicity",
        barcode: "0199584721910",
        buy_price_uah: 1529,
      },
    });
  });

  it("returns null when everything is empty, so the row is removed", () => {
    expect(parseSupplyForm(form({}))).toEqual({ value: null });
  });

  it("refuses a bad barcode, link or price", () => {
    expect(parseSupplyForm(form({ supply_barcode: "12ab" }))).toHaveProperty("error");
    expect(parseSupplyForm(form({ supply_supplier_url: "muziker.ua/x" }))).toHaveProperty("error");
    expect(parseSupplyForm(form({ supply_supplier_url: "http://muziker.ua/x" }))).toHaveProperty("error");
    expect(parseSupplyForm(form({ supply_buy_price_uah: "15.5" }))).toHaveProperty("error");
  });
});
