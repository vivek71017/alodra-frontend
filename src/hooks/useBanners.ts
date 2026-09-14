import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface PublicBanner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  displayOrder: number;
}

/**
 * GET /api/v1/banners — public, no auth. The backend already filters to active banners
 * that have an image (see BannerRepository#findByActiveTrueAndImageUrlIsNotNullOrderByDisplayOrderAsc),
 * ordered by displayOrder, so this hook is a thin pass-through with no client-side
 * filtering/sorting to duplicate or get out of sync with the backend.
 */
export function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: async () => {
      const { data } = await api.get<PublicBanner[]>("/api/v1/banners");
      return data;
    },
    staleTime: 60_000,
  });
}
