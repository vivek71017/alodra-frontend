import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Page, Review, ReviewSummary } from "../types";

export function useProductReviews(productId: string | undefined, page = 0) {
  return useQuery({
    queryKey: ["reviews", productId, page],
    queryFn: async () => {
      const { data } = await api.get<Page<Review>>(`/api/v1/products/${productId}/reviews`, { params: { page, size: 10 } });
      return data;
    },
    enabled: !!productId,
  });
}

export function useReviewSummary(productId: string | undefined) {
  return useQuery({
    queryKey: ["review-summary", productId],
    queryFn: async () => {
      const { data } = await api.get<ReviewSummary>(`/api/v1/products/${productId}/reviews/summary`);
      return data;
    },
    enabled: !!productId,
  });
}

export function useCreateReview(productId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ rating, comment }: { rating: number; comment: string }) => {
      const { data } = await api.post<Review>(`/api/v1/products/${productId}/reviews`, { rating, comment });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      queryClient.invalidateQueries({ queryKey: ["review-summary", productId] });
    },
  });
}
