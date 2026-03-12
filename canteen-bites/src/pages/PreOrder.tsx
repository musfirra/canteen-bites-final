import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories } from "@/data/menuData";
import { CategoryFilter } from "@/components/menu/CategoryFilter";
import { SearchBar } from "@/components/menu/SearchBar";
import { usePreOrder } from "@/hooks/usePreOrder";
import { useAuth } from "@/hooks/useAuth";
import { useMenuItems } from "@/hooks/useMenuItems";
import { toast } from "sonner";
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  Clock,
  Phone,
  User,
  FileText,
  ChevronRight,
  Leaf,
  Flame,
  Loader2,
} from "lucide-react";

const PreOrder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSummary, setShowSummary] = useState(false);

  const {
    items,
    customerDetails,
    addItem,
    removeItem,
    updateQuantity,
    setCustomerDetails,
    getTotalItems,
    getTotalPrice,
  } = usePreOrder();

  const { user, profile } = useAuth();
  const { menuItems, isLoading } = useMenuItems();

  // Pre-fill customer details if logged in
  useState(() => {
    if (profile?.username) {
      setCustomerDetails({ name: profile.username });
    }
    if (profile?.phone) {
      setCustomerDetails({ phone: profile.phone });
    }
  });

  // Add pre-selected item from URL params
  useState(() => {
    const itemId = searchParams.get("item");
    const quantity = parseInt(searchParams.get("qty") || "1");
    if (itemId && menuItems.length > 0) {
      const item = menuItems.find((i) => i.id === itemId);
      if (item && item.isAvailable) {
        for (let i = 0; i < quantity; i++) {
          addItem(item);
        }
      }
    }
  });

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && item.isAvailable;
    });
  }, [selectedCategory, searchQuery, menuItems]);

  const getItemQuantity = (itemId: string) => {
    const orderItem = items.find((i) => i.item.id === itemId);
    return orderItem?.quantity || 0;
  };

  const handleProceedToPayment = () => {
    if (items.length === 0) {
      toast.error("Please add at least one item to your order");
      return;
    }

    if (!customerDetails.name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!customerDetails.phone.trim() || customerDetails.phone.length < 10) {
      toast.error("Please enter a valid phone number");
      return;
    }

    if (!user) {
      toast.error("Please sign in to place a pre-order");
      navigate("/auth");
      return;
    }

    navigate("/pre-order/payment");
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (showSummary) {
    return (
      <MainLayout>
        <div className="container py-6 space-y-6 pb-40">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSummary(false)}
            className="mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Menu
          </Button>

          <h1 className="font-display text-2xl font-bold">Order Summary</h1>

          {/* Order Items */}
          <div className="bg-card rounded-xl p-4 shadow-soft space-y-4">
            <h2 className="font-semibold">Your Items</h2>
            {items.map(({ item, quantity }) => (
              <div
                key={item.id}
                className="flex items-center gap-3 py-3 border-b border-border last:border-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">₹{item.price} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.id, quantity - 1)}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => addItem(item)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <span className="font-semibold w-20 text-right">
                  ₹{item.price * quantity}
                </span>
              </div>
            ))}
          </div>

          {/* Customer Details Form */}
          <div className="bg-card rounded-xl p-4 shadow-soft space-y-4">
            <h2 className="font-semibold">Your Details</h2>

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={customerDetails.name}
                  onChange={(e) => setCustomerDetails({ name: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={customerDetails.phone}
                  onChange={(e) => setCustomerDetails({ phone: e.target.value })}
                  className="pl-10"
                  maxLength={10}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pickupTime">Pickup Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
                <Select
                  value={customerDetails.pickupTime}
                  onValueChange={(value) => setCustomerDetails({ pickupTime: value })}
                >
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select pickup time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">In 15 minutes</SelectItem>
                    <SelectItem value="30">In 30 minutes</SelectItem>
                    <SelectItem value="45">In 45 minutes</SelectItem>
                    <SelectItem value="60">In 1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Special Instructions (Optional)</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <Textarea
                  id="notes"
                  placeholder="Any special requests..."
                  value={customerDetails.notes}
                  onChange={(e) => setCustomerDetails({ notes: e.target.value })}
                  className="pl-10 min-h-[80px]"
                />
              </div>
            </div>
          </div>

          {/* Fixed Bottom Bar */}
          <div className="fixed bottom-16 left-0 right-0 bg-card border-t border-border p-4 shadow-elevated">
            <div className="container max-w-lg mx-auto">
              <div className="flex items-center justify-between mb-3">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="font-display text-2xl font-bold text-primary">
                  ₹{getTotalPrice()}
                </span>
              </div>
              <Button
                variant="warm"
                size="lg"
                className="w-full"
                onClick={handleProceedToPayment}
              >
                Proceed to Payment
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-6 space-y-6 pb-40">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-xl font-bold">Pre-Order</h1>
              <p className="text-sm text-muted-foreground">
                Select items for advance booking
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        {/* Categories */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Menu Items Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const quantity = getItemQuantity(item.id);
            return (
              <div
                key={item.id}
                className="bg-card rounded-xl overflow-hidden shadow-soft"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-28 object-cover"
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    {item.isVegetarian && (
                      <span className="w-5 h-5 rounded-full bg-available flex items-center justify-center">
                        <Leaf className="w-3 h-3 text-available-foreground" />
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="w-5 h-5 rounded-full bg-unavailable flex items-center justify-center">
                        <Flame className="w-3 h-3 text-unavailable-foreground" />
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm line-clamp-1">{item.name}</h3>
                  <p className="text-primary font-semibold text-sm mt-1">
                    ₹{item.price}
                  </p>

                  {quantity === 0 ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => addItem(item)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  ) : (
                    <div className="flex items-center justify-between mt-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="font-semibold">{quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => addItem(item)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Fixed Bottom Cart Summary */}
        {getTotalItems() > 0 && (
          <div className="fixed bottom-16 left-0 right-0 bg-card border-t border-border p-4 shadow-elevated">
            <div className="container max-w-lg mx-auto">
              <Button
                variant="warm"
                size="lg"
                className="w-full justify-between"
                onClick={() => setShowSummary(true)}
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  <span>{getTotalItems()} items</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>₹{getTotalPrice()}</span>
                  <ChevronRight className="w-5 h-5" />
                </div>
              </Button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PreOrder;
