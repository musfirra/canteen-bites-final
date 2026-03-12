import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  Clock,
  CheckCircle2,
  ChefHat,
  Bell,
  XCircle,
  Package,
  CreditCard,
} from "lucide-react";
import { format } from "date-fns";
import { generateUPILink, MERCHANT_CONFIG, isMobileDevice } from "@/lib/upi";
import api from "@/lib/api";

interface Order {
  id: string;
  customer_name: string;
  status: string;
  total_amount: number;
  payment_status: string;
  pickup_time: string;
  created_at: string;
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: "text-yellow-500", label: "Pending" },
  confirmed: { icon: CheckCircle2, color: "text-blue-500", label: "Confirmed" },
  preparing: { icon: ChefHat, color: "text-orange-500", label: "Preparing" },
  ready: { icon: Bell, color: "text-available", label: "Ready for Pickup" },
  completed: { icon: Package, color: "text-muted-foreground", label: "Completed" },
  cancelled: { icon: XCircle, color: "text-unavailable", label: "Cancelled" },
};

const MyOrders = () => {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/myorders');
      const mappedOrders = data.map((o: any) => ({
        id: o._id,
        customer_name: o.customerName,
        status: o.status,
        total_amount: o.totalAmount,
        payment_status: o.paymentStatus,
        pickup_time: o.pickupTime,
        created_at: o.createdAt
      }));
      setOrders(mappedOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }

    if (user) {
      fetchOrders();
    }
  }, [user, authLoading, navigate]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      await api.put(`/orders/${orderId}/cancel`);
      toast.success("Order cancelled successfully");
      fetchOrders();
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    }
  };

  const handleContinuePayment = async (order: Order) => {
    const orderRef = `ORD-${order.id.slice(0, 8)}`;
    const upiLink = generateUPILink({
      merchantUPI: MERCHANT_CONFIG.upiId,
      merchantName: MERCHANT_CONFIG.name,
      amount: order.total_amount,
      transactionNote: `Order ${orderRef}`,
      transactionRef: orderRef,
    });

    if (isMobileDevice()) {
      window.location.href = upiLink;
    }

    sessionStorage.setItem("pendingOrderId", order.id);
    toast.info("Payment initiated");
  };

  const handleConfirmPayment = async (orderId: string) => {
    try {
      await api.put(`/orders/${orderId}/payment`, { paymentStatus: "completed" });
      toast.success("Payment confirmed! Your order is being prepared.");
      fetchOrders();
    } catch (error) {
      console.error("Error confirming payment:", error);
      toast.error("Failed to confirm payment");
    }
  };

  if (authLoading || isLoading) {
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
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">My Orders</h1>
            <p className="text-sm text-muted-foreground">
              Track your pre-orders
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No orders yet</p>
            <Button onClick={() => navigate("/pre-order")}>
              Place Your First Order
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = status.icon;

              return (
                <div
                  key={order.id}
                  className="bg-card rounded-xl p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(order.created_at), "MMM d, yyyy • h:mm a")}
                      </p>
                      <p className="font-mono text-sm font-medium mt-1">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 ${status.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-sm font-medium">{status.label}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex justify-between mb-1.5">
                      {["Pending", "Confirmed", "Preparing", "Ready"].map(
                        (step, index) => {
                          const steps = ["pending", "confirmed", "preparing", "ready"];
                          const currentIndex = steps.indexOf(order.status);
                          const isActive = index <= currentIndex;
                          const isCompleted = order.status === "completed";

                          return (
                            <div
                              key={step}
                              className={`text-xs ${isActive || isCompleted
                                ? "text-primary"
                                : "text-muted-foreground"
                                }`}
                            >
                              {step}
                            </div>
                          );
                        }
                      )}
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{
                          width:
                            order.status === "cancelled"
                              ? "0%"
                              : order.status === "completed"
                                ? "100%"
                                : `${(["pending", "confirmed", "preparing", "ready"].indexOf(
                                  order.status
                                ) +
                                  1) *
                                25
                                }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pickup at</p>
                      <p className="font-semibold">
                        {order?.pickup_time &&format(new Date(order?.pickup_time), "h:mm a")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="font-display text-lg font-bold text-primary">
                        ₹{order.total_amount}
                      </p>
                    </div>
                  </div>

                  {(order.status === "pending" || order.status === "confirmed") && order.payment_status === "pending" && (
                    <div className="space-y-2 mt-4">
                      <Button
                        variant="warm"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          handleContinuePayment(order);
                          sessionStorage.setItem("pendingOrderId", order.id);
                        }}
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Continue Payment
                      </Button>
                      {sessionStorage.getItem("pendingOrderId") === order.id && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => handleConfirmPayment(order.id)}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          I've Completed the Payment
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-unavailable hover:text-unavailable hover:bg-unavailable/10"
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel Order
                      </Button>
                    </div>
                  )}

                  {(order.status === "pending" || order.status === "confirmed") && order.payment_status !== "pending" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-4 text-unavailable hover:text-unavailable hover:bg-unavailable/10"
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel Order
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default MyOrders;
