import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Smartphone } from "lucide-react";

const PaymentMethods = () => {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="container py-6 max-w-md mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display text-xl font-bold">Payment Methods</h1>
        </div>

        <div className="bg-card rounded-xl shadow-soft overflow-hidden">
          <div className="flex items-center gap-4 p-4 border-b border-border">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 via-red-500 to-yellow-500 flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Google Pay / UPI</p>
              <p className="text-sm text-muted-foreground">Default payment method</p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-available/20 text-available text-xs font-medium">Active</span>
          </div>

          <div className="flex items-center gap-4 p-4">
            <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Cash at Counter</p>
              <p className="text-sm text-muted-foreground">Pay when you pick up</p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">Available</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          UPI is the recommended payment method for faster order processing.
        </p>
      </div>
    </MainLayout>
  );
};

export default PaymentMethods;
