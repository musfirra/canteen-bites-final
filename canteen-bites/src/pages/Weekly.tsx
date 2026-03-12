import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { useMenuItems, useWeeklySchedule } from "@/hooks/useMenuItems";
import { cn } from "@/lib/utils";
import { Calendar, Loader2 } from "lucide-react";

const days = [
  { id: "monday", label: "Mon" },
  { id: "tuesday", label: "Tue" },
  { id: "wednesday", label: "Wed" },
  { id: "thursday", label: "Thu" },
  { id: "friday", label: "Fri" },
  { id: "saturday", label: "Sat" },
  { id: "sunday", label: "Sun" },
];

const Weekly = () => {
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  const [selectedDay, setSelectedDay] = useState(today);
  const { menuItems, isLoading: itemsLoading } = useMenuItems();
  const { schedule, isLoading: scheduleLoading } = useWeeklySchedule();

  const daySchedule = schedule[selectedDay] || [];
  const isClosed = daySchedule.length === 0;
  const dayItems = menuItems.filter((item) => daySchedule.includes(item.id));

  const isLoading = itemsLoading || scheduleLoading;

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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full gradient-warm flex items-center justify-center">
            <Calendar className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Weekly Menu</h1>
            <p className="text-sm text-muted-foreground">Plan your meals ahead</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {days.map((day) => (
            <button
              key={day.id}
              onClick={() => setSelectedDay(day.id)}
              className={cn(
                "flex flex-col items-center px-4 py-3 rounded-xl transition-all duration-200 min-w-[60px]",
                selectedDay === day.id
                  ? "gradient-warm text-primary-foreground shadow-soft"
                  : "bg-card text-muted-foreground hover:bg-accent shadow-soft"
              )}
            >
              <span className="text-xs font-medium">{day.label}</span>
              <span className={cn(
                "text-lg font-display font-bold",
                day.id === today && selectedDay !== day.id && "text-primary"
              )}>
                {day.id === today ? "Today" : ""}
              </span>
            </button>
          ))}
        </div>

        {isClosed ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center">
              <Calendar className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="font-display text-xl font-semibold">Canteen Closed</h2>
            <p className="text-muted-foreground">
              The canteen is closed on {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}s
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-lg capitalize">
                {selectedDay === today ? "Today's Menu" : `${selectedDay}'s Menu`}
              </h2>
              <span className="text-sm text-muted-foreground">{dayItems.length} items</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dayItems.map((item, index) => (
                <MenuItemCard key={item.id} item={item} index={index} />
              ))}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default Weekly;
