import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { OrderResponse, Page, RazorpayOrderResponse, ShippingAddressInput } from "../types";

export function useMyOrders(page = 0) {
  return useQuery({
    queryKey: ["orders", page],
    queryFn: async () => {
      const { data } = await api.get<Page<OrderResponse>>("/api/v1/orders", { params: { page, size: 10 } });
      return data;
    },
  });
}

export function useMyOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data } = await api.get<OrderResponse>(`/api/v1/orders/${id}`);
      return data;
    },
    enabled: !!id,
    // Payment confirmation ultimately comes from a Razorpay webhook,
    // not this tab — so while an order sits at PENDING_PAYMENT, poll for the status the
    // webhook will eventually set, rather than leaving the page looking stuck.
    refetchInterval: (query) => (query.state.data?.status === "PENDING_PAYMENT" ? 3000 : false),
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { shippingAddress: ShippingAddressInput; couponCode?: string }) => {
      const { data } = await api.post<OrderResponse>("/api/v1/orders/checkout", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useCreateRazorpayOrder() {
  return useMutation({
    mutationFn: async (orderId: string) => {
      const { data } = await api.post<RazorpayOrderResponse>(`/api/v1/orders/${orderId}/razorpay-order`);
      return data;
    },
  });
}
