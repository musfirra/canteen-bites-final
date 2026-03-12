import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import ItemDetail from "./pages/ItemDetail";
import Cart from "./pages/Cart";
import Favorites from "./pages/Favorites";
import Weekly from "./pages/Weekly";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import AppSettings from "./pages/AppSettings";
import HelpFaq from "./pages/HelpFaq";
import PaymentMethods from "./pages/PaymentMethods";
import Auth from "./pages/Auth";
import PreOrder from "./pages/PreOrder";
import PreOrderPayment from "./pages/PreOrderPayment";
import OrderConfirmation from "./pages/OrderConfirmation";
import MyOrders from "./pages/MyOrders";
import Admin from "./pages/Admin";
import ResetPassword from "./pages/ResetPassword";
import { AdminRoute } from "./components/AdminRoute";
import { AuthProvider } from "./contexts/AuthContext";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/Notifications";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/home" element={<Index />} />
            <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
            <Route path="/item/:id" element={<ItemDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/weekly" element={<Weekly />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/edit-profile" element={<EditProfile />} />
            <Route path="/app-settings" element={<AppSettings />} />
            <Route path="/help-faq" element={<HelpFaq />} />
            <Route path="/payment-methods" element={<PaymentMethods />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/pre-order" element={<PreOrder />} />
            <Route path="/pre-order/payment" element={<PreOrderPayment />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
