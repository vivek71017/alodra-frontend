import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Page, Product } from "../types";

export type ProductSort = "recommended" | "newest" | "price_asc" | "price_desc";

interface ProductListParams {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
}

export function useProductList(params: ProductListParams & { page?: number }) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => {
      const { data } = await api.get<Page<Product>>("/api/v1/products", {
        params: {
          category: params.category,
          q: params.q || undefined,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          sort: params.sort && params.sort !== "recommended" ? params.sort : undefined,
          page: params.page ?? 0,
          size: 20,
        },
      });
      return data;
    },
  });
}

/**
 * Shop page listing with a "Load more" pattern — each successful fetch appends its page
 * to the accumulated result instead of replacing it, and getNextPageParam stops asking
 * for more once the backend reports there's no next page (page.number is 0-indexed,
 * totalPages the count), so products beyond the first 20 are reachable without a
 * separate pager UI. Phase 12: category/q/price range/sort are all reflected in the
 * ShopPage URL and passed straight through to the backend — filtering/sorting always
 * happens server-side, never client-side over an already-fetched page.
 */
export function useInfiniteProductList(params: ProductListParams) {
  return useInfiniteQuery({
    // Nested under "products" (not a separate "products-infinite" top-level key) so
    // every existing `invalidateQueries({ queryKey: ["products"] })` call — admin
    // create/update/deactivate/reactivate — still catches this cache too. TanStack Query
    // matches by key-array prefix, so a sibling top-level string would silently escape
    // those invalidations.
    queryKey: ["products", "infinite", params],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<Page<Product>>("/api/v1/products", {
        params: {
          category: params.category,
          q: params.q || undefined,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          sort: params.sort && params.sort !== "recommended" ? params.sort : undefined,
          page: pageParam,
          size: 20,
        },
      });
      return data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.number + 1 < lastPage.totalPages ? lastPage.number + 1 : undefined),
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data } = await api.get<Product>(`/api/v1/products/${slug}`);
      return data;
    },
    enabled: !!slug,
  });
}
