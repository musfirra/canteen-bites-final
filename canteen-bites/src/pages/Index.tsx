import { useState, useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { CategoryFilter } from "@/components/menu/CategoryFilter";
import { SearchBar } from "@/components/menu/SearchBar";
import { categories } from "@/data/menuData";
import { useMenuItems } from "@/hooks/useMenuItems";
import { Sparkles, Loader2 } from "lucide-react";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { menuItems, isLoading } = useMenuItems();
  console.log(menuItems)

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, menuItems]);

  const availableCount = filteredItems.filter((item) => item.isAvailable).length;

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-6 space-y-6">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-2xl gradient-warm p-6 text-primary-foreground">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-medium opacity-90">Today's Special</span>
            </div>
            <h1 className="font-display text-2xl font-bold mb-1">
              Fresh & Delicious
            </h1>
            <p className="text-sm opacity-90">
              {availableCount} items available right now
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary-foreground/10 rounded-full blur-2xl" />
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary-foreground/10 rounded-full blur-xl" />
        </section>

        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <section>
          <h2 className="font-display font-semibold text-lg mb-4">Categories</h2>
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-lg">
              {selectedCategory === "all" ? "All Dishes" : categories.find(c => c.id === selectedCategory)?.name}
            </h2>
            <span className="text-sm text-muted-foreground">
              {filteredItems.length} items
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No items found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item, index) => (
                <MenuItemCard key={item.id} item={item} index={index} />
              ))}
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
};

export default Index;
