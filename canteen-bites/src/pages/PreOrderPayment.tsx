import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { usePreOrder } from "@/hooks/usePreOrder";
import { useAuth } from "@/hooks/useAuth";
import { generateUPILink, MERCHANT_CONFIG, isMobileDevice } from "@/lib/upi";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Smartphone,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/api";
import Qrcode from "./scanner.jpeg"

const PreOrderPayment = () => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentInitiated, setPaymentInitiated] = useState(false);

  const { items, customerDetails, getTotalPrice, reset } = usePreOrder();
  const { user } = useAuth();

  const totalAmount = getTotalPrice();

  const handleGPayPayment = async () => {
    if (!user) {
      toast.error("Please sign in to place an order");
      navigate("/auth");
      return;
    }

    setIsProcessing(true);

    try {
      const orderItems = items.map(orderItem => ({
        name: orderItem.item.name,
        quantity: orderItem.quantity,
        image: orderItem.item.image,
        price: orderItem.item.price,
        menuItem: orderItem.item.id
      }));

      const pickupTime = new Date(Date.now() + Number(customerDetails.pickupTime) * 60000);

      const { data: order } = await api.post('/orders', {
        orderItems,
        paymentMethod: 'UPI',
        totalPrice: totalAmount,
      });

      const orderRef = `ORD-${order._id.slice(0, 8)}`;
      const upiLink = generateUPILink({
        merchantUPI: MERCHANT_CONFIG.upiId,
        merchantName: MERCHANT_CONFIG.name,
        amount: totalAmount,
        transactionNote: `Order ${orderRef}`,
        transactionRef: orderRef,
      });

      if (isMobileDevice()) {
        window.location.href = upiLink;
      }

      setPaymentInitiated(true);
      sessionStorage.setItem("pendingOrderId", order._id);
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
    if (!orderId) {
      toast.error("Order not found. Please try again.");
      return;
    }

    setIsProcessing(true);

    try {
      await api.put(`/orders/${orderId}/payment`, { paymentStatus: "completed" });
      reset();
      sessionStorage.removeItem("pendingOrderId");
      toast.success("Payment confirmed! Your order is being prepared.");
      navigate(`/order-confirmation/${orderId}`);
    } catch (error: any) {
      console.error("Payment confirmation error:", error);
      toast.error(error.response?.data?.message || "Failed to confirm payment.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <MainLayout>
        <div className="container py-20 text-center">
          <p className="text-muted-foreground mb-4">No items in your order</p>
          <Button onClick={() => navigate("/pre-order")}>Go to Pre-Order</Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-6 max-w-md mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">Payment</h1>
            <p className="text-sm text-muted-foreground">
              Complete your order with GPay
            </p>
          </div>
        </div>

        <div className="bg-card rounded-xl p-4 shadow-soft">
          <h2 className="font-semibold mb-3">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items ({items.length})</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Processing Fee</span>
              <span className="text-available">FREE</span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between font-semibold text-base">
                <span>Total</span>
                <span className="text-primary">₹{totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-4 shadow-soft">
          <h2 className="font-semibold mb-3">Pickup Details</h2>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Name:</span>{" "}
              {customerDetails.name}
            </p>
            <p>
              <span className="text-muted-foreground">Phone:</span>{" "}
              {customerDetails.phone}
            </p>
            <p>
              <span className="text-muted-foreground">Pickup in:</span>{" "}
              {customerDetails.pickupTime} minutes
            </p>
            {customerDetails.notes && (
              <p>
                <span className="text-muted-foreground">Notes:</span>{" "}
                {customerDetails.notes}
              </p>
            )}
          </div>
        </div>

        {!paymentInitiated ? (
          <div className="space-y-4">
            <h2 className="font-semibold">Payment Method</h2>

            <Button
              variant="outline"
              className="w-full h-auto p-4 justify-start gap-4"
              onClick={handleGPayPayment}
              disabled={isProcessing}
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 via-red-500 to-yellow-500 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold">Google Pay / UPI</p>
                <p className="text-sm text-muted-foreground">
                  Pay using any UPI app
                </p>
              </div>
              {isProcessing && <Loader2 className="w-5 h-5 animate-spin" />}
            </Button>

            <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center">
              <ShieldCheck className="w-4 h-4" />
              <span>Secure payment powered by UPI</span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-muted rounded-xl p-6 text-center">
              <Smartphone className="w-16 h-16 mx-auto mb-4 text-primary animate-bounce-soft" />
              <h2 className="font-display text-lg font-bold mb-2">
                Complete Payment in GPay
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Your UPI app should have opened. Complete the payment there, then
                come back and confirm below.
              </p>

              {!isMobileDevice() && (
                <div className="bg-card rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-2">
                    On desktop? Scan this with your phone:
                  </p>
                  <div className="w-40 h-40 mx-auto bg-muted rounded-lg flex items-center justify-center">
                    <img src={Qrcode} alt="QR Code" />
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="warm"
              size="lg"
              className="w-full"
              onClick={handlePaymentConfirmation}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  I've Completed the Payment
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setPaymentInitiated(false)}
            >
              Try Different Payment Method
            </Button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PreOrderPayment;
