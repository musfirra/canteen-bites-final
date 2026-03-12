import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { MenuItem } from "@/types/menu";
import api from "@/lib/api";

export const useMenuItems = () => {
  const queryClient = useQueryClient();

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ["menu-items"],
    queryFn: async () => {
      const { data } = await api.get('/menu');
      return data.map((item: any) => ({
        id: item._id,
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        isAvailable: item.isAvailable,
        rating: item.rating,
        reviewCount: item.reviewCount,
        isVegetarian: item.isVegetarian,
        isSpicy: item.isSpicy,
        preparationTime: item.preparationTime,
        calories: item.calories,
      }));
    },
  });

  const updateItem = useMutation({
    mutationFn: async (updates: any) => {
      const { id, ...rest } = updates;
      const { data } = await api.put(`/menu/${id}`, rest);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu-items"] }),
  });

  const createItem = useMutation({
    mutationFn: async (item: any) => {
      const { data } = await api.post('/menu', item);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu-items"] }),
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/menu/${id}`);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu-items"] }),
  });

  return { menuItems, isLoading, updateItem, createItem, deleteItem };
};

export const useWeeklySchedule = () => {
  const queryClient = useQueryClient();

  // For now, we'll keep the schedule logic similar but it could also be moved to backend
  const { data: schedule = {}, isLoading } = useQuery({
    queryKey: ["weekly-schedule"],
    queryFn: async () => {
      // In a real app, this would be a backend call
      return {};
    },
  });

  const setDayItems = useMutation({
    mutationFn: async ({ day, itemIds }: { day: string; itemIds: string[] }) => {
      console.log("Setting day items (not yet implemented in backend):", day, itemIds);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["weekly-schedule"] }),
  });

  return { schedule, isLoading, setDayItems };
};
