import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { PublicSettings } from "../types";

/**
 * GET /api/v1/settings/public — no auth. Backs Header/Footer/HomePage's brand name,
 * tagline, contact info, social links, and promo message, so those aren't hardcoded
 * frontend constants duplicating what the admin can configure (Phase 11.1/12.20).
 * Callers should treat every field as possibly null/empty and fall back to sensible
 * copy — an admin who hasn't touched Settings yet should see the same defaults the
 * site always had, not blank sections.
 */
export function usePublicSettings() {
  return useQuery({
    queryKey: ["settings", "public"],
    queryFn: async () => {
      const { data } = await api.get<PublicSettings>("/api/v1/settings/public");
      return data;
    },
    staleTime: 5 * 60_000, // brand settings change rarely
  });
}
