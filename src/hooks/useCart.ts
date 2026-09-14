import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { CartResponse } from "../types";

const CART_KEY = ["cart"];

export function useCart() {
  return useQuery({
    queryKey: CART_KEY,
    queryFn: async () => {
      const { data } = await api.get<CartResponse>("/api/v1/cart");
      return data;
    },
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { productId: string; quantity: number }) => {
      const { data } = await api.post<CartResponse>("/api/v1/cart/items", body);
      return data;
    },
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
      const { data } = await api.patch<CartResponse>(`/api/v1/cart/items/${productId}`, { quantity });
      return data;
    },
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      const { data } = await api.delete<CartResponse>(`/api/v1/cart/items/${productId}`);
      return data;
    },
    onSuccess: (data) => queryClient.setQueryData(CART_KEY, data),
  });
}
