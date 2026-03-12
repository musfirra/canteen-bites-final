import { create } from "zustand";
import api from "@/lib/api";

interface FavoritesStore {
  favorites: string[];
  addFavorite: (itemId: string) => void;
  removeFavorite: (itemId: string) => void;
  toggleFavorite: (itemId: string) => void;
  isFavorite: (itemId: string) => boolean;
}

export const useFavorites = create<FavoritesStore>((set, get) => ({
  favorites: [],
  
  addFavorite: (itemId) => {
    const { favorites } = get();
    if (!favorites.includes(itemId)) {
      const newFavorites = [...favorites, itemId];
      set({ favorites: newFavorites });
      api.put('/users/favorites', { favorites: newFavorites }).catch(() => {});
    }
  },
  
  removeFavorite: (itemId) => {
    const { favorites } = get();
    if (favorites.includes(itemId)) {
      const newFavorites = favorites.filter((id) => id !== itemId);
      set({ favorites: newFavorites });
      api.put('/users/favorites', { favorites: newFavorites }).catch(() => {});
    }
  },
  
  toggleFavorite: (itemId) => {
    const { favorites } = get();
    let newFavorites;
    if (favorites.includes(itemId)) {
      newFavorites = favorites.filter((id) => id !== itemId);
    } else {
      newFavorites = [...favorites, itemId];
    }
    set({ favorites: newFavorites });
    api.put('/users/favorites', { favorites: newFavorites }).catch(() => {});
  },
  
  isFavorite: (itemId) => {
    return get().favorites.includes(itemId);
  },
}));
