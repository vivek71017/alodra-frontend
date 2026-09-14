import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { CouponPreview } from "../types";

export function useValidateCoupon() {
  return useMutation({
    mutationFn: async ({ code, subtotal }: { code: string; subtotal: number }) => {
      const { data } = await api.post<CouponPreview>("/api/v1/coupons/validate", { code, subtotal });
      return data;
    },
  });
}
