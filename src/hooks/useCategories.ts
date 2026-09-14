import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Category } from "../types";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await api.get<Category[]>("/api/v1/categories");
      return data;
    },
    staleTime: 5 * 60_000, // categories change rarely — cache a bit longer than the default
  });
}
