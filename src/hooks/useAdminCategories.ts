import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { AdminCategory, Category, Page } from "../types";

export type CategoryInput = { name: string; description?: string; imageUrl?: string; displayOrder: number; active?: boolean };

export function useAdminCategories(page = 0) {
  return useQuery({
    queryKey: ["admin-categories", page],
    queryFn: async () => {
      const { data } = await api.get<Page<AdminCategory>>("/api/v1/admin/categories", { params: { page, size: 50 } });
      return data;
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CategoryInput) => {
      const { data } = await api.post<Category>("/api/v1/admin/categories", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: CategoryInput & { active: boolean } }) => {
      const { data } = await api.put<Category>(`/api/v1/admin/categories/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

/** POST /api/v1/admin/categories/{id}/image — reuses the shared ImageUploadService on
 *  the backend (same as products/banners). Only usable once the category exists. */
export function useUploadCategoryImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post<Category>(`/api/v1/admin/categories/${id}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
