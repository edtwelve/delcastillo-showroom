import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ShowroomProduct, ShowroomVariant } from '../types/showroom';
import { useShowroom } from './ShowroomContext';

export interface CartItem {
  variant_id: string;
  product_id: string;
  handle: string;
  title: string;
  vendor: string;
  option1_name: string | null;
  option1_value: string | null;
  option2_name: string | null;
  option2_value: string | null;
  price_cop: number;
  image_url: string | null;
  available_qty: number;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotalCop: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: ShowroomProduct,
    variant: ShowroomVariant,
    qty?: number
  ) => { added: boolean; reachedMax: boolean };
  updateQty: (variantId: string, nextQty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  getVariantQty: (variantId: string) => number;
}

const STORAGE_KEY = 'dc_showroom_cart_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.variant_id === 'string' &&
        typeof item.qty === 'number' &&
        item.qty > 0
    );
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, isLoading, error } = useShowroom();
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  // Synchronize stored bag quantities & prices against fresh live showroom data
  useEffect(() => {
    if (isLoading || error || products.length === 0) return;

    const variantLookup = new Map<
      string,
      { product: ShowroomProduct; variant: ShowroomVariant }
    >();
    for (const product of products) {
      for (const variant of product.variants) {
        variantLookup.set(variant.variant_id, { product, variant });
      }
    }

    setItems((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const reconciled: CartItem[] = [];

      for (const item of prev) {
        const live = variantLookup.get(item.variant_id);
        if (!live || live.variant.available_qty <= 0) {
          changed = true;
          continue;
        }
        const clampedQty = Math.min(item.qty, live.variant.available_qty);
        const nextImage = live.variant.image_url ?? live.product.primaryImageUrl;
        if (
          clampedQty !== item.qty ||
          live.variant.price_cop !== item.price_cop ||
          live.variant.available_qty !== item.available_qty ||
          live.product.title !== item.title ||
          nextImage !== item.image_url
        ) {
          changed = true;
        }
        reconciled.push({
          ...item,
          title: live.product.title,
          vendor: live.product.vendor,
          handle: live.product.handle,
          price_cop: live.variant.price_cop,
          image_url: nextImage,
          available_qty: live.variant.available_qty,
          qty: clampedQty,
        });
      }

      return changed ? reconciled : prev;
    });
  }, [products, isLoading, error]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: ShowroomProduct, variant: ShowroomVariant, qty = 1) => {
      if (variant.available_qty <= 0 || qty <= 0) {
        return { added: false, reachedMax: true };
      }

      let added = false;
      let reachedMax = false;

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.variant_id === variant.variant_id
        );

        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          if (!existing) return prev;
          const nextQty = Math.min(existing.qty + qty, variant.available_qty);
          if (nextQty === existing.qty) {
            reachedMax = true;
            return prev;
          }
          added = true;
          reachedMax = nextQty >= variant.available_qty;
          const copy = [...prev];
          copy[existingIndex] = {
            ...existing,
            price_cop: variant.price_cop,
            available_qty: variant.available_qty,
            image_url: variant.image_url ?? product.primaryImageUrl,
            qty: nextQty,
          };
          return copy;
        }

        const initialQty = Math.min(qty, variant.available_qty);
        added = true;
        reachedMax = initialQty >= variant.available_qty;
        return [
          ...prev,
          {
            variant_id: variant.variant_id,
            product_id: product.product_id,
            handle: product.handle,
            title: product.title,
            vendor: product.vendor,
            option1_name: variant.option1_name,
            option1_value: variant.option1_value,
            option2_name: variant.option2_name,
            option2_value: variant.option2_value,
            price_cop: variant.price_cop,
            image_url: variant.image_url ?? product.primaryImageUrl,
            available_qty: variant.available_qty,
            qty: initialQty,
          },
        ];
      });

      return { added, reachedMax };
    },
    []
  );

  const updateQty = useCallback((variantId: string, nextQty: number) => {
    setItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.variant_id !== variantId);
      }
      return prev.map((item) => {
        if (item.variant_id !== variantId) return item;
        return {
          ...item,
          qty: Math.min(nextQty, Math.max(1, item.available_qty)),
        };
      });
    });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variant_id !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getVariantQty = useCallback(
    (variantId: string) =>
      items.find((item) => item.variant_id === variantId)?.qty ?? 0,
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotalCop = useMemo(
    () => items.reduce((sum, item) => sum + item.price_cop * item.qty, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotalCop,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      getVariantQty,
    }),
    [
      items,
      totalItems,
      subtotalCop,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      getVariantQty,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return ctx;
}
