import { MainLayout } from "@/components/layout/MainLayout";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { useFavorites } from "@/hooks/useFavorites";
import { useMenuItems } from "@/hooks/useMenuItems";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Favorites = () => {
  const navigate = useNavigate();
  const { favorites } = useFavorites();
  const { menuItems, isLoading } = useMenuItems();
  const favoriteItems = menuItems.filter((item) => favorites.includes(item.id));

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (favoriteItems.length === 0) {
    return (
      <MainLayout>
        <div className="container py-12 text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center">
            <Heart className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display text-xl font-semibold">No favorites yet</h2>
          <p className="text-muted-foreground">Tap the heart icon on dishes you love to save them here</p>
          <Button variant="warm" onClick={() => navigate("/")} className="mt-4">Browse Menu</Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Favorites</h1>
          <span className="text-sm text-muted-foreground">{favoriteItems.length} items</span>
        </div>
        <div className="bg-primary/10 rounded-xl p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-full gradient-warm flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Get Notified!</h3>
            <p className="text-sm text-muted-foreground">We'll notify you when your favorite items become available</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoriteItems.map((item, index) => (
            <MenuItemCard key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default Favorites;
