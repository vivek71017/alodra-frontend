import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Product } from "../types";
import { useAuth } from "./useAuth";

const WISHLIST_KEY = ["wishlist"];

export function useWishlist() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: WISHLIST_KEY,
    queryFn: async () => {
      const { data } = await api.get<{ products: Product[] }>("/api/v1/wishlist");
      return data.products;
    },
    enabled: isAuthenticated,
  });
}

/** True/false membership check for a single product, backed by the same cached list. */
export function useIsWishlisted(productId: string): boolean {
  const { data } = useWishlist();
  return !!data?.some((p) => p.id === productId);
}

export function useAddToWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      await api.post(`/api/v1/wishlist/${productId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WISHLIST_KEY }),
  });
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      await api.delete(`/api/v1/wishlist/${productId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WISHLIST_KEY }),
  });
}
