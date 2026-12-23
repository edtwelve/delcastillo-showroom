import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { fetchPublicShowroom } from '../services/showroomService';
import {
  groupShowroomRows,
  type PublicShowroomRow,
  type ShowroomProduct,
} from '../types/showroom';

interface ShowroomContextValue {
  rows: PublicShowroomRow[];
  products: ShowroomProduct[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getProductByHandle: (handle: string) => ShowroomProduct | undefined;
}

const ShowroomContext = createContext<ShowroomContextValue | undefined>(undefined);

export function ShowroomProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<PublicShowroomRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShowroom = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPublicShowroom();
      setRows(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al cargar el catálogo.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShowroom();
  }, [loadShowroom]);

  const products = useMemo(() => groupShowroomRows(rows), [rows]);

  const getProductByHandle = useCallback(
    (handle: string) => products.find((product) => product.handle === handle),
    [products]
  );

  const value = useMemo<ShowroomContextValue>(
    () => ({
      rows,
      products,
      isLoading,
      error,
      refresh: loadShowroom,
      getProductByHandle,
    }),
    [rows, products, isLoading, error, loadShowroom, getProductByHandle]
  );

  return (
    <ShowroomContext.Provider value={value}>{children}</ShowroomContext.Provider>
  );
}

export function useShowroom(): ShowroomContextValue {
  const ctx = useContext(ShowroomContext);
  if (!ctx) {
    throw new Error('useShowroom debe usarse dentro de ShowroomProvider');
  }
  return ctx;
}
