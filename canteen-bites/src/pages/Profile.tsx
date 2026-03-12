import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  User,
  Bell,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronRight,
  Settings,
  Star,
  ClipboardList,
  LogIn,
  Shield
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";


const Profile = () => {
  const navigate = useNavigate();
  const { user, profile, signOut, isLoading, isAdmin } = useAuth();
  const [showRateDialog, setShowRateDialog] = useState(false);
  const [rateStars, setRateStars] = useState(0);
  const [rateComment, setRateComment] = useState("");

  const handleLogout = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error("Failed to log out");
    } else {
      toast.success("Logged out successfully");
      navigate("/");
    }
  };


  const handleRateApp = () => {
    if (rateStars === 0) {
      toast.error("Please select a rating");
      return;
    }
    toast.success("Thanks for your feedback! 🎉");
    setShowRateDialog(false);
    setRateStars(0);
    setRateComment("");
  };


  const menuSections = [
    ...(isAdmin ? [{
      title: "Admin",
      items: [
        { icon: Shield, label: "Admin Panel", action: () => navigate("/admin") },
      ],
    }] : []),
    {
      title: "Orders",
      items: [
        { icon: ClipboardList, label: "My Orders", action: () => navigate("/my-orders") },
      ],
    },
    {
      title: "Account",
      items: [
        { icon: User, label: "Edit Profile", action: () => navigate("/edit-profile") },
        { icon: Bell, label: "Notifications", action: () => { }, badge: "3" },
        { icon: CreditCard, label: "Payment Methods", action: () => navigate("/payment-methods") },
      ],
    },
    {
      title: "Preferences",
      items: [
        { icon: Settings, label: "App Settings", action: () => navigate("/app-settings") },
        { icon: Star, label: "Rate This App", action: () => setShowRateDialog(true) },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: HelpCircle, label: "Help & FAQ", action: () => navigate("/help-faq") },
      ],
    },
  ];

  if (!user && !isLoading) {
    return (
      <MainLayout>
        <div className="container max-w-3xl py-6 space-y-6">
          <div className="flex items-center gap-4 bg-card rounded-2xl p-6 shadow-soft">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h1 className="font-display text-xl font-bold">Guest User</h1>
              <p className="text-sm text-muted-foreground">Sign in for full features</p>
            </div>
            <Button variant="warm" size="sm" onClick={() => navigate("/auth")}>
              <LogIn className="w-4 h-4 mr-1" /> Sign In
            </Button>
          </div>

          {/* Show limited menu sections for guests */}
          {menuSections.filter(s => s.title === "Preferences" || s.title === "Support").map((section) => (
            <div key={section.title} className="space-y-2">
              <h2 className="font-display font-semibold text-sm text-muted-foreground px-1">
                {section.title}
              </h2>
              <div className="bg-card rounded-xl shadow-soft overflow-hidden">
                {section.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="w-full flex items-center gap-4 p-4 hover:bg-accent transition-colors border-b border-border last:border-0"
                  >
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <span className="flex-1 text-left font-medium">{item.label}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container max-w-3xl py-6 space-y-6">
        {/* Profile Header */}
        <div className="flex items-center gap-4 bg-card rounded-2xl p-6 shadow-soft">
          <div className="w-16 h-16 rounded-full gradient-warm flex items-center justify-center text-2xl font-display font-bold text-primary-foreground">
            {profile?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-xl font-bold">
              {profile?.username || "User"}
            </h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="outline" size="sm">
            Edit
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card rounded-xl p-4 text-center shadow-soft">
            <span className="font-display text-2xl font-bold text-primary">0</span>
            <p className="text-xs text-muted-foreground mt-1">Orders</p>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-soft">
            <span className="font-display text-2xl font-bold text-primary">0</span>
            <p className="text-xs text-muted-foreground mt-1">Reviews</p>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-soft">
            <span className="font-display text-2xl font-bold text-primary">₹0</span>
            <p className="text-xs text-muted-foreground mt-1">Saved</p>
          </div>
        </div>

        {/* Menu Sections */}
        {menuSections.map((section) => (
          <div key={section.title} className="space-y-2">
            <h2 className="font-display font-semibold text-sm text-muted-foreground px-1">
              {section.title}
            </h2>
            <div className="bg-card rounded-xl shadow-soft overflow-hidden">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="w-full flex items-center gap-4 p-4 hover:bg-accent transition-colors border-b border-border last:border-0"
                >
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <span className="flex-1 text-left font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout */}
        <Button
          variant="outline"
          className="w-full text-unavailable hover:text-unavailable hover:bg-unavailable/10"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </Button>
      </div>


      {/* Rate App Dialog */}
      <Dialog open={showRateDialog} onOpenChange={setShowRateDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Rate This App</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">How would you rate your experience?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRateStars(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${star <= rateStars ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"
                      }`}
                  />
                </button>
              ))}
            </div>
            <Textarea
              placeholder="Tell us what you think (optional)"
              value={rateComment}
              onChange={(e) => setRateComment(e.target.value)}
              rows={3}
            />
            <Button variant="warm" className="w-full" onClick={handleRateApp}>
              Submit Rating
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default Profile;
