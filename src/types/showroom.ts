export interface PublicShowroomRow {
  product_id: string;
  handle: string;
  title: string;
  vendor: string;
  product_type: string | null;
  variant_id: string;
  option1_name: string | null;
  option1_value: string | null;
  option2_name: string | null;
  option2_value: string | null;
  price_cop: number;
  image_url: string | null;
  available_qty: number;
  is_last_unit: boolean;
}

export interface ShowroomVariant {
  variant_id: string;
  option1_name: string | null;
  option1_value: string | null;
  option2_name: string | null;
  option2_value: string | null;
  price_cop: number;
  image_url: string | null;
  available_qty: number;
  is_last_unit: boolean;
}

export interface ShowroomProduct {
  product_id: string;
  handle: string;
  title: string;
  vendor: string;
  product_type: string | null;
  minPriceCop: number;
  maxPriceCop: number;
  primaryImageUrl: string | null;
  variants: ShowroomVariant[];
  availableSizes: string[];
  hasLastUnit: boolean;
}

const APPAREL_SIZE_ORDER: Record<string, number> = {
  XXS: 1,
  XS: 2,
  S: 3,
  M: 4,
  L: 5,
  XL: 6,
  XXL: 7,
  '2XL': 7,
  XXXL: 8,
  '3XL': 8,
  '4XL': 9,
  UNICA: 100,
  ÚNICA: 100,
  OS: 100,
  'ONE SIZE': 100,
};

function extractNumericSize(value: string): number | null {
  const cleaned = value.trim().replace(',', '.');
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }
  const match = cleaned.match(/^(?:US|EU|EUR|COL|UK|TALLA)?\s*(\d+(?:\.\d+)?)$/i);
  if (match && match[1]) {
    return Number(match[1]);
  }
  return null;
}

export function compareSizes(a: string, b: string): number {
  const normA = a.trim().toUpperCase();
  const normB = b.trim().toUpperCase();

  const apparelA = APPAREL_SIZE_ORDER[normA];
  const apparelB = APPAREL_SIZE_ORDER[normB];
  if (apparelA !== undefined && apparelB !== undefined) {
    return apparelA - apparelB;
  }

  const numA = extractNumericSize(normA);
  const numB = extractNumericSize(normB);
  if (numA !== null && numB !== null) {
    return numA - numB;
  }

  if (apparelA !== undefined && numB !== null) return -1;
  if (numA !== null && apparelB !== undefined) return 1;

  return a.localeCompare(b, 'es-CO', { numeric: true, sensitivity: 'base' });
}

function normalizeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function groupShowroomRows(rows: PublicShowroomRow[]): ShowroomProduct[] {
  const productMap = new Map<string, PublicShowroomRow[]>();

  for (const row of rows) {
    const existing = productMap.get(row.product_id);
    if (existing) {
      existing.push(row);
    } else {
      productMap.set(row.product_id, [row]);
    }
  }

  const grouped: ShowroomProduct[] = [];

  for (const [productId, productRows] of productMap.entries()) {
    const first = productRows[0];
    if (!first) continue;

    const variants: ShowroomVariant[] = productRows
      .map((row) => ({
        variant_id: row.variant_id,
        option1_name: row.option1_name,
        option1_value: row.option1_value?.trim() || null,
        option2_name: row.option2_name,
        option2_value: row.option2_value?.trim() || null,
        price_cop: Number(row.price_cop) || 0,
        image_url: normalizeImageUrl(row.image_url),
        available_qty: Math.max(0, Number(row.available_qty) || 0),
        is_last_unit: Boolean(row.is_last_unit),
      }))
      .sort((a, b) => {
        const sizeA = a.option1_value ?? '';
        const sizeB = b.option1_value ?? '';
        const sizeCmp = compareSizes(sizeA, sizeB);
        if (sizeCmp !== 0) return sizeCmp;

        const colorA = a.option2_value ?? '';
        const colorB = b.option2_value ?? '';
        const colorCmp = colorA.localeCompare(colorB, 'es-CO', { sensitivity: 'base' });
        if (colorCmp !== 0) return colorCmp;

        return a.price_cop - b.price_cop;
      });

    let minPriceCop = Number.POSITIVE_INFINITY;
    let maxPriceCop = 0;
    let primaryImageUrl: string | null = null;
    let hasLastUnit = false;
    const sizeSet = new Set<string>();

    for (const variant of variants) {
      if (variant.price_cop < minPriceCop) minPriceCop = variant.price_cop;
      if (variant.price_cop > maxPriceCop) maxPriceCop = variant.price_cop;
      if (!primaryImageUrl && variant.image_url) {
        primaryImageUrl = variant.image_url;
      }
      if (variant.available_qty > 0) {
        if (variant.option1_value) {
          sizeSet.add(variant.option1_value);
        }
        if (variant.is_last_unit) {
          hasLastUnit = true;
        }
      }
    }

    if (!Number.isFinite(minPriceCop)) {
      minPriceCop = 0;
    }

    grouped.push({
      product_id: productId,
      handle: first.handle,
      title: first.title,
      vendor: first.vendor,
      product_type: first.product_type,
      minPriceCop,
      maxPriceCop,
      primaryImageUrl,
      variants,
      availableSizes: Array.from(sizeSet).sort(compareSizes),
      hasLastUnit,
    });
  }

  return grouped.sort((a, b) => {
    const vendorCmp = a.vendor.localeCompare(b.vendor, 'es-CO', { sensitivity: 'base' });
    if (vendorCmp !== 0) return vendorCmp;
    return a.title.localeCompare(b.title, 'es-CO', { sensitivity: 'base' });
  });
}
