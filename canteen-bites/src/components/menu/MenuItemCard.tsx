import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/types/menu";
import { useCart } from "@/hooks/useCart";
import { useFavorites } from "@/hooks/useFavorites";
import { Star, Clock, Heart, Plus, Flame, Leaf } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface MenuItemCardProps {
  item: MenuItem;
  index?: number;
}

export const MenuItemCard = ({ item, index = 0 }: MenuItemCardProps) => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(item.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.isAvailable) {
      toast.error("This item is currently unavailable");
      return;
    }
    addItem(item);
    toast.success(`${item.name} added to cart!`);
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(item.id);
    if (!favorite) {
      toast.success(`${item.name} added to favorites!`);
    }
  };

  return (
    <div
      onClick={() => navigate(`/item/${item.id}`)}
      className="group relative bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition-all duration-300 cursor-pointer animate-slide-up"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Availability badge */}
        <Badge
          variant={item.isAvailable ? "available" : "unavailable"}
          className="absolute top-3 left-3"
        >
          {item.isAvailable ? "Available" : "Sold Out"}
        </Badge>

        {/* Favorite button */}
        <button
          onClick={handleToggleFavorite}
          className="absolute top-3 right-3 p-2 rounded-full bg-card/90 backdrop-blur-sm hover:bg-card transition-all duration-200 shadow-soft"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${favorite ? "fill-unavailable text-unavailable" : "text-muted-foreground"
              }`}
          />
        </button>

        {/* Tags */}
        <div className="absolute bottom-3 left-3 flex gap-2">
          {item.isVegetarian && (
            <span className="flex items-center gap-1 text-xs bg-available/90 text-available-foreground px-2 py-1 rounded-full">
              <Leaf className="w-3 h-3" />
              Veg
            </span>
          )}
          {item.isSpicy && (
            <span className="flex items-center gap-1 text-xs bg-unavailable/90 text-unavailable-foreground px-2 py-1 rounded-full">
              <Flame className="w-3 h-3" />
              Spicy
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {item.name}
          </h3>
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-medium">{item.rating}</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {item.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-lg text-primary">
              ₹{item.price}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {item.preparationTime} min
            </span>
          </div>

          <Button
            variant={item.isAvailable ? "warm" : "secondary"}
            size="icon"
            onClick={handleAddToCart}
            disabled={!item.isAvailable}
            className="rounded-full w-9 h-9"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
