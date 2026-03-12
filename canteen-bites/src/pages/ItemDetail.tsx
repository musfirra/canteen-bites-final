import { useParams, useNavigate } from "react-router-dom";
import { useMenuItems } from "@/hooks/useMenuItems";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useFavorites } from "@/hooks/useFavorites";
import { ReviewSection } from "@/components/reviews/ReviewSection";
import {
  ArrowLeft,
  Star,
  Clock,
  Heart,
  Minus,
  Plus,
  Flame,
  Leaf,
  Zap,
  ShoppingBag,
  CalendarClock,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { menuItems, isLoading } = useMenuItems();
  const [quantity, setQuantity] = useState(1);
  const item = menuItems.find((i) => String(i.id) === id);
  const favorite = item ? isFavorite(item.id) : false;
  if (isLoading) {
    return (
      <MainLayout showHeader={false}>
        <div className="container py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (!item) {
    return (
      <MainLayout showHeader={false}>
        <div className="container py-12 text-center">
          <p className="text-muted-foreground">Item not found</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Go Back
          </Button>
        </div>
      </MainLayout>
    );
  }

  const handleAddToCart = () => {
    if (!item.isAvailable) {
      toast.error("This item is currently unavailable");
      return;
    }
    for (let i = 0; i < quantity; i++) addItem(item);
    toast.success(`${quantity}x ${item.name} added to cart!`);
  };

  return (
    <MainLayout showHeader={false}>
      <div className="lg:flex lg:gap-8 lg:container lg:py-6">
        <div className="relative h-72 lg:h-auto lg:w-1/2 lg:rounded-2xl overflow-hidden lg:sticky lg:top-20 lg:self-start">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 p-2 rounded-full bg-card/90 backdrop-blur-sm shadow-soft hover:bg-card transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              toggleFavorite(item.id);
              toast.success(
                favorite ? "Removed from favorites" : "Added to favorites",
              );
            }}
            className="absolute top-4 right-4 p-2 rounded-full bg-card/90 backdrop-blur-sm shadow-soft hover:bg-card transition-all"
          >
            <Heart
              className={`w-5 h-5 ${favorite ? "fill-unavailable text-unavailable" : "text-muted-foreground"}`}
            />
          </button>
          <Badge
            variant={item.isAvailable ? "available" : "unavailable"}
            className="absolute bottom-4 left-4"
          >
            {item.isAvailable ? "Available Now" : "Sold Out"}
          </Badge>
        </div>

        <div className="container lg:container-none lg:flex-1 py-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-2xl lg:text-3xl font-bold">
                {item.name}
              </h1>
              <span className="font-display text-2xl lg:text-3xl font-bold text-primary">
                ₹{item.price}
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-medium">{item.rating}</span>
                <span className="text-muted-foreground">
                  ({item.reviewCount} reviews)
                </span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{item.preparationTime} min</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {item.isVegetarian && (
              <Badge variant="available" className="gap-1">
                <Leaf className="w-3 h-3" />
                Vegetarian
              </Badge>
            )}
            {item.isSpicy && (
              <Badge variant="unavailable" className="gap-1">
                <Flame className="w-3 h-3" />
                Spicy
              </Badge>
            )}
            {item.calories && (
              <Badge variant="secondary" className="gap-1">
                <Zap className="w-3 h-3" />
                {item.calories} cal
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-semibold">Description</h2>
            <p className="text-muted-foreground leading-relaxed">
              {item.description}
            </p>
          </div>

          <ReviewSection itemId={item.id} />
        </div>
      </div>

      <div className="fixed bottom-20 lg:bottom-0 left-0 lg:left-64 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border p-4">
        <div className="container flex items-center gap-4">
          <div className="flex items-center gap-3 bg-muted rounded-xl p-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="h-8 w-8"
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="w-8 text-center font-semibold">{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setQuantity(quantity + 1)}
              className="h-8 w-8"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <Button
            variant="outline"
            size="lg"
            onClick={() =>
              navigate(`/pre-order?item=${item.id}&qty=${quantity}`)
            }
            disabled={!item.isAvailable}
            className="gap-2"
          >
            <CalendarClock className="w-5 h-5" />
            Pre-Book
          </Button>
          <Button
            variant="warm"
            size="lg"
            className="flex-1"
            onClick={handleAddToCart}
            disabled={!item.isAvailable}
          >
            <ShoppingBag className="w-5 h-5" />
            Add - ₹{item.price * quantity}
          </Button>
        </div>
      </div>
    </MainLayout>
  );
};

export default ItemDetail;
