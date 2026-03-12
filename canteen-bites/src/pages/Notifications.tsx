import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
    Bell,
    Check,
    Trash2,
    Package,
    User,
    Settings,
    ArrowLeft,
    Loader2,
    Circle,
} from "lucide-react";
import { format } from "date-fns";
import api from "@/lib/api";

interface Notification {
    _id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
    relatedId?: string;
}

const Notifications = () => {
    const navigate = useNavigate();
    const { user, isLoading: authLoading } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            console.log("Fetching notifications...");
            const { data } = await api.get("/notifications");
            console.log("Notifications received:", data);
            setNotifications(Array.isArray(data) ? data : []);
        } catch (error: any) {
            console.error("Error fetching notifications:", error);
            const errorMessage = error.response?.data?.message || "Failed to load notifications";
            toast.error(errorMessage);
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
            fetchNotifications();
        }
    }, [user, authLoading, navigate]);

    const markAsRead = async (id: string) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(
                notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n))
            );
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put("/notifications/readall");
            setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
            toast.success("All notifications marked as read");
        } catch (error) {
            console.error("Error marking all as read:", error);
            toast.error("Failed to mark all as read");
        }
    };

    const clearAll = async () => {
        try {
            await api.delete("/notifications");
            setNotifications([]);
            toast.success("Notifications cleared");
        } catch (error) {
            console.error("Error clearing notifications:", error);
            toast.error("Failed to clear notifications");
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case "order":
                return <Package className="w-5 h-5 text-primary" />;
            case "account":
                return <User className="w-5 h-5 text-blue-500" />;
            case "system":
                return <Settings className="w-5 h-5 text-orange-500" />;
            default:
                return <Bell className="w-5 h-5 text-muted-foreground" />;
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
            <div className="container py-6 space-y-6 pb-24">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <h1 className="font-display text-xl font-bold">Notifications</h1>
                    </div>
                    {notifications.length > 0 && (
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                                <Check className="w-4 h-4 mr-2" />
                                Read All
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearAll}
                                className="text-unavailable hover:text-unavailable"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Clear
                            </Button>
                        </div>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="text-center py-20 bg-card rounded-2xl shadow-soft">
                        <Bell className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                        <p className="text-muted-foreground italic">No notifications yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notification) => (
                            <div
                                key={notification._id}
                                onClick={() => !notification.isRead && markAsRead(notification._id)}
                                className={`flex gap-4 p-4 rounded-xl border transition-all cursor-pointer ${notification.isRead
                                    ? "bg-background border-border"
                                    : "bg-primary/5 border-primary/20 shadow-soft"
                                    }`}
                            >
                                <div className="mt-1">{getIcon(notification.type)}</div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <h3
                                            className={`font-medium text-sm ${notification.isRead ? "text-foreground" : "text-primary"
                                                }`}
                                        >
                                            {notification.title}
                                        </h3>
                                        <span className="text-[10px] text-muted-foreground">
                                            {format(new Date(notification.createdAt), "h:mm a")}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground leading-snug">
                                        {notification.message}
                                    </p>
                                </div>
                                {!notification.isRead && (
                                    <div className="mt-1">
                                        <Circle className="w-2 h-2 fill-primary text-primary" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </MainLayout>
    );
};

export default Notifications;
