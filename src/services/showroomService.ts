import { getSupabaseClient } from '../lib/supabase';
import type { PublicShowroomRow } from '../types/showroom';

/**
 * ÚNICA llamada autorizada a Supabase desde el frontend público en esta fase.
 * Prohibido consultar tablas internas (`products`, `variants`, `variant_costs`,
 * `web_orders`, `inventory_movements`).
 */
export async function fetchPublicShowroom(): Promise<PublicShowroomRow[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_public_showroom');

  if (error) {
    throw new Error(
      error.message || 'No fue posible consultar el catálogo en vivo.'
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return data.map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      product_id: String(row.product_id ?? ''),
      handle: String(row.handle ?? ''),
      title: String(row.title ?? ''),
      vendor: String(row.vendor ?? ''),
      product_type:
        row.product_type === null || row.product_type === undefined
          ? null
          : String(row.product_type),
      variant_id: String(row.variant_id ?? ''),
      option1_name:
        row.option1_name === null || row.option1_name === undefined
          ? null
          : String(row.option1_name),
      option1_value:
        row.option1_value === null || row.option1_value === undefined
          ? null
          : String(row.option1_value),
      option2_name:
        row.option2_name === null || row.option2_name === undefined
          ? null
          : String(row.option2_name),
      option2_value:
        row.option2_value === null || row.option2_value === undefined
          ? null
          : String(row.option2_value),
      price_cop: Number(row.price_cop ?? 0),
      image_url:
        row.image_url === null || row.image_url === undefined
          ? null
          : String(row.image_url),
      available_qty: Number(row.available_qty ?? 0),
      is_last_unit: Boolean(row.is_last_unit),
    };
  });
}
