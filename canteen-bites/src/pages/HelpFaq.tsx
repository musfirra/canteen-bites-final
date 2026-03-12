import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "How do I place an order?", a: "Browse the menu, add items to your cart, and proceed to checkout. You can pay using UPI/GPay." },
  { q: "How do I pick up my order?", a: "After payment, you'll receive a digital bill. Show this bill at the canteen counter to collect your food." },
  { q: "Can I cancel my order?", a: "You can cancel pending orders from the My Orders page. Once the order is being prepared, it cannot be cancelled." },
  { q: "How do I pre-order food?", a: "Use the Pre-Book option on any item to schedule a pickup time. Pay in advance and your food will be ready when you arrive." },
  { q: "How do ratings and reviews work?", a: "After viewing a food item, you can rate it from 1-5 stars and leave a written review to help other students." },
  { q: "I forgot my password. What do I do?", a: "On the sign-in page, use the password reset option. A reset link will be sent to your registered email." },
  { q: "How do I contact support?", a: "Visit the canteen office during working hours or email canteen@campus.edu for any issues." },
];

const HelpFaq = () => {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="container py-6 max-w-md mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display text-xl font-bold">Help & FAQ</h1>
        </div>

        <Accordion type="single" collapsible className="bg-card rounded-xl shadow-soft overflow-hidden">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="px-4 text-left text-sm font-medium">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="px-4 text-sm text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="bg-primary/10 rounded-xl p-4 text-center">
          <p className="text-sm font-medium mb-1">Still need help?</p>
          <p className="text-sm text-muted-foreground">Contact: canteen@campus.edu</p>
        </div>
      </div>
    </MainLayout>
  );
};

export default HelpFaq;
