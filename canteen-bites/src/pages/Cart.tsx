import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { generateUPILink, MERCHANT_CONFIG, isMobileDevice } from "@/lib/upi";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Loader2, Smartphone, CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";

const Cart = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCart();
  const { user, profile } = useAuth();
  const totalPrice = getTotalPrice();
  const deliveryFee = 0;
  const grandTotal = totalPrice + deliveryFee;

  const [step, setStep] = useState<"cart" | "details" | "payment">("cart");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [customerDetails, setCustomerDetails] = useState({
    name: profile?.username || "",
    phone: profile?.phone || "",
    notes: "",
  });

  const handleProceedToDetails = () => {
    if (!user) {
      toast.error("Please sign in to place an order");
      navigate("/auth");
      return;
    }
    setStep("details");
  };

  const handleProceedToPayment = () => {
    if (!customerDetails.name.trim() || !customerDetails.phone.trim()) {
      toast.error("Please fill in your name and phone number");
      return;
    }
    setStep("payment");
  };

  const handleGPayPayment = async () => {
    setIsProcessing(true);
    try {
      const orderItems = items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        image: item.image,
        price: item.price,
        menuItem: item.id
      }));

      const { data: order } = await api.post('/orders', {
        orderItems,
        paymentMethod: 'UPI', // Defaulting to UPI as per the context
        totalPrice: grandTotal,
      });

      const orderRef = `ORD-${order._id.slice(0, 8)}`;
      const upiLink = generateUPILink({
        merchantUPI: MERCHANT_CONFIG.upiId,
        merchantName: MERCHANT_CONFIG.name,
        amount: grandTotal,
        transactionNote: `Order ${orderRef}`,
        transactionRef: orderRef,
      });

      if (isMobileDevice()) {
        window.location.href = upiLink;
      }

      sessionStorage.setItem("pendingOrderId", order._id);
      setPaymentInitiated(true);
    } catch (error: any) {
      console.error("Order creation error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to create order. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentConfirmation = async () => {
    const orderId = sessionStorage.getItem("pendingOrderId");
    if (!orderId) { toast.error("Order not found"); return; }
    setIsProcessing(true);
    try {
      await api.put(`/orders/${orderId}/payment`, { paymentStatus: "completed" });
      clearCart();
      sessionStorage.removeItem("pendingOrderId");
      toast.success("Payment confirmed! Your order is being prepared.");
      navigate(`/order-confirmation/${orderId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to confirm payment.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <MainLayout>
        <div className="container py-12 text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display text-xl font-semibold">Your cart is empty</h2>
          <p className="text-muted-foreground">Add some delicious items to get started</p>
          <Button variant="warm" onClick={() => navigate("/home")} className="mt-4">Browse Menu</Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container max-w-2xl py-6 space-y-6">
        {step === "cart" && (
          <>
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl font-bold">Your Cart</h1>
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-unavailable">Clear All</Button>
            </div>

            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 bg-card rounded-xl p-4 shadow-soft animate-slide-up">
                  <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold truncate">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">₹{item.price} each</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                        <Button variant="ghost" size="icon" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-7 w-7"><Minus className="w-3 h-3" /></Button>
                        <span className="w-6 text-center font-medium text-sm">{item.quantity}</span>
                        <Button variant="ghost" size="icon" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-7 w-7"><Plus className="w-3 h-3" /></Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-primary">₹{item.price * item.quantity}</span>
                        <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="h-8 w-8 text-unavailable hover:text-unavailable hover:bg-unavailable/10"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-card rounded-xl p-4 shadow-soft space-y-3">
              <h2 className="font-display font-semibold">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{totalPrice}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Processing Fee</span><span className="text-available">FREE</span></div>
                <div className="h-px bg-border" />
                <div className="flex justify-between font-display font-bold text-lg"><span>Total</span><span className="text-primary">₹{grandTotal}</span></div>
              </div>
            </div>
          </>
        )}

        {step === "details" && (
          <>
            <h1 className="font-display text-2xl font-bold">Pickup Details</h1>
            <div className="bg-card rounded-xl p-6 shadow-soft space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={customerDetails.name} onChange={(e) => setCustomerDetails(p => ({ ...p, name: e.target.value }))} placeholder="Your name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={customerDetails.phone} onChange={(e) => setCustomerDetails(p => ({ ...p, phone: e.target.value }))} placeholder="Your phone" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Special Instructions (optional)</Label>
                <Textarea id="notes" value={customerDetails.notes} onChange={(e) => setCustomerDetails(p => ({ ...p, notes: e.target.value }))} placeholder="Any special requests..." rows={2} />
              </div>
            </div>
          </>
        )}

        {step === "payment" && !paymentInitiated && (
          <>
            <h1 className="font-display text-2xl font-bold">Payment</h1>
            <div className="bg-card rounded-xl p-4 shadow-soft space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Items ({items.length})</span><span>₹{grandTotal}</span></div>
              <div className="flex justify-between font-semibold text-base border-t border-border pt-2"><span>Total</span><span className="text-primary">₹{grandTotal}</span></div>
            </div>
            <Button variant="outline" className="w-full h-auto p-4 justify-start gap-4" onClick={handleGPayPayment} disabled={isProcessing}>
              <div className="w-12 h-12 rounded-lg gradient-warm flex items-center justify-center"><CreditCard className="w-6 h-6 text-primary-foreground" /></div>
              <div className="text-left flex-1"><p className="font-semibold">Google Pay / UPI</p><p className="text-sm text-muted-foreground">Pay using any UPI app</p></div>
              {isProcessing && <Loader2 className="w-5 h-5 animate-spin" />}
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center"><ShieldCheck className="w-4 h-4" /><span>Secure payment powered by UPI</span></div>
          </>
        )}

        {step === "payment" && paymentInitiated && (
          <div className="space-y-6">
            <div className="bg-muted rounded-xl p-6 text-center">
              <Smartphone className="w-16 h-16 mx-auto mb-4 text-primary animate-bounce-soft" />
              <h2 className="font-display text-lg font-bold mb-2">Complete Payment in GPay</h2>
              <p className="text-sm text-muted-foreground mb-4">Complete the payment in your UPI app, then confirm below.</p>
              {!isMobileDevice() && (
                <div className="bg-card rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-2">On desktop? Scan with your phone:</p>
                  <div className="w-40 h-40 mx-auto bg-muted rounded-lg flex items-center justify-center">
                    <img src="/qr.jpeg" alt="QR Code" />
                  </div>
                </div>
              )}
            </div>
            <Button variant="warm" size="lg" className="w-full" onClick={handlePaymentConfirmation} disabled={isProcessing}>
              {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5 mr-2" /> I've Completed the Payment</>}
            </Button>
          </div>
        )}
      </div>

      {/* Bottom action buttons */}
      {step === "cart" && (
        <div className="fixed bottom-20 lg:bottom-0 left-0 lg:left-64 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border p-4">
          <div className="container max-w-2xl">
            <Button variant="warm" size="xl" className="w-full" onClick={handleProceedToDetails}>
              Proceed to Checkout - ₹{grandTotal} <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      )}
      {step === "details" && (
        <div className="fixed bottom-20 lg:bottom-0 left-0 lg:left-64 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border p-4">
          <div className="container max-w-2xl flex gap-3">
            <Button variant="outline" size="lg" onClick={() => setStep("cart")}>Back</Button>
            <Button variant="warm" size="lg" className="flex-1" onClick={handleProceedToPayment}>
              Continue to Payment <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Cart;
