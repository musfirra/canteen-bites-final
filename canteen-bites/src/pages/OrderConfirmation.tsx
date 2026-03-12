import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Loader2,
  Home,
  ClipboardList,
} from "lucide-react";
import { format } from "date-fns";
import api from "@/lib/api";

interface OrderItem {
  id: string;
  item_name: string;
  item_price: number;
  quantity: number;
  item_image: string;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  status: string;
  total_amount: number;
  payment_status: string;
  pickup_time: string;
  notes: string | null;
  created_at: string;
}

const OrderConfirmation = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;

      try {
        const { data } = await api.get(`/orders/${orderId}`);
        const mappedOrder: Order = {
          id: data._id,
          customer_name: data.customerName,
          customer_phone: data.customerPhone,
          status: data.status,
          total_amount: data.totalAmount,
          payment_status: data.paymentStatus,
          pickup_time: data.pickupTime,
          notes: data.notes,
          created_at: data.createdAt,
        };
        setOrder(mappedOrder);

        const mappedItems: OrderItem[] = data.orderItems.map((item: any) => ({
          id: item._id,
          item_name: item.name,
          item_price: item.price,
          quantity: item.quantity,
          item_image: item.image,
        }));
        setOrderItems(mappedItems);
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (!order) {
    return (
      <MainLayout>
        <div className="container py-20 text-center">
          <p className="text-muted-foreground mb-4">Order not found</p>
          <Button onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </MainLayout>
    );
  }

  const pickupTime = new Date(order.pickup_time);
  const estimatedPrepTime = Math.ceil(
    (pickupTime.getTime() - new Date(order.created_at).getTime()) / 60000
  );

  return (
    <MainLayout>
      <div className="container py-6 max-w-md mx-auto space-y-6">
        {/* Success Header */}
        <div className="text-center py-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-available/20 flex items-center justify-center animate-scale-in">
            <CheckCircle2 className="w-10 h-10 text-available" />
          </div>
          <h1 className="font-display text-2xl font-bold text-available">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground mt-2">
            Your order has been placed successfully
          </p>
        </div>

        {/* Order Info Card */}
        <div className="bg-card rounded-xl p-6 shadow-soft text-center">
          <p className="text-sm text-muted-foreground mb-1">Order ID</p>
          <p className="font-display text-xl font-bold tracking-wider">
            {order.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        {/* Pickup Time */}
        <div className="bg-primary/10 rounded-xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Clock className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Pickup Time</p>
            <p className="font-semibold">
              {pickupTime && !isNaN(new Date(pickupTime).getTime())
                ? format(new Date(pickupTime), "h:mm a")
                : "Time not available"}
            </p>
            <p className="text-xs text-muted-foreground">
              Ready in ~{estimatedPrepTime} minutes
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-card rounded-xl p-4 shadow-soft">
          <h2 className="font-semibold mb-4">Order Items</h2>
          <div className="space-y-3">
            {orderItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.item_image}
                  alt={item.item_name}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.item_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty: {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-sm">
                  ₹{item.item_price * item.quantity}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between">
            <span className="font-semibold">Total Paid</span>
            <span className="font-display text-xl font-bold text-primary">
              ₹{order.total_amount}
            </span>
          </div>
        </div>

        {/* Pickup Details */}
        <div className="bg-card rounded-xl p-4 shadow-soft">
          <h2 className="font-semibold mb-4">Pickup Details</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm">{order.customer_name}</p>
                <p className="text-xs text-muted-foreground">Canteen Counter</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <p className="text-sm">{order.customer_phone}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-4">
          <Button
            variant="warm"
            size="lg"
            className="w-full"
            onClick={() => navigate("/my-orders")}
          >
            <ClipboardList className="w-5 h-5 mr-2" />
            Track Your Orders
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => navigate("/")}
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    </MainLayout>
  );
};

export default OrderConfirmation;
