import { create } from "zustand";
import { api } from "@/lib/apiClient";
import type { Season } from "@/types/entities";

interface SeasonState {
  seasons: Season[];
  selectedSeasonId: string | null;
  loading: boolean;
  fetchSeasons: () => Promise<void>;
  selectSeason: (id: string) => void;
}

export const useSeasonStore = create<SeasonState>((set, get) => ({
  seasons: [],
  selectedSeasonId: null,
  loading: false,

  fetchSeasons: async () => {
    set({ loading: true });
    try {
      const res = await api.get<Season[]>("/seasons");
      const seasons = res.data ?? [];
      const current = get().selectedSeasonId;
      const stillValid = current && seasons.some((s) => s._id === current);
      set({
        seasons,
        selectedSeasonId: stillValid ? current : seasons[0]?._id ?? null,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  selectSeason: (id) => set({ selectedSeasonId: id }),
}));
