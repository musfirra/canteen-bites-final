import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useMenuItems, useWeeklySchedule } from "@/hooks/useMenuItems";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  LayoutDashboard, ShoppingBag, UtensilsCrossed, Users,
  LogOut, Search, ArrowRight, IndianRupee, Clock, CheckCircle2,
  Loader2, Plus, Pencil, Trash2, Calendar, Star
} from "lucide-react";

type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  total_amount: number;
  status: OrderStatus;
  payment_status: string;
  created_at: string;
  notes: string | null;
  order_items: { item_name: string; quantity: number; item_price: number }[];
}

interface UserProfile {
  id: string;
  username: string | null;
  phone: string | null;
  created_at: string;
  role?: string;
}

const statusFlow: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "completed"];

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};

const categories = [
  { id: "breakfast", label: "Breakfast" },
  { id: "main-course", label: "Main Course" },
  { id: "snacks", label: "Snacks" },
  { id: "beverages", label: "Beverages" },
];

const days = [
  { id: "monday", label: "Monday" },
  { id: "tuesday", label: "Tuesday" },
  { id: "wednesday", label: "Wednesday" },
  { id: "thursday", label: "Thursday" },
  { id: "friday", label: "Friday" },
  { id: "saturday", label: "Saturday" },
  { id: "sunday", label: "Sunday" },
];

const emptyForm = {
  id: "",
  name: "",
  description: "",
  price: 0,
  category: "breakfast",
  image: "",
  isAvailable: true,
  isVegetarian: false,
  isSpicy: false,
  preparationTime: 15,
  calories: undefined as number | undefined,
};

const Admin = () => {
  const navigate = useNavigate();
  const { signOut, isAdmin, isLoading: authLoading } = useAuth();
  const { menuItems, isLoading: menuLoading, updateItem, createItem, deleteItem } = useMenuItems();
  const { schedule, setDayItems } = useWeeklySchedule();
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOrders, setSearchOrders] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchUsers, setSearchUsers] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState(emptyForm);
  const [isNew, setIsNew] = useState(false);
  const [scheduleDay, setScheduleDay] = useState("monday");
  const [dayItemIds, setDayItemIds] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && isAdmin === false) {
      navigate("/");
      return;
    }
    if (!authLoading && isAdmin === true) {
      fetchOrders();
      fetchUsers();
    }
  }, [isAdmin, authLoading, navigate]);

  useEffect(() => {
    setDayItemIds(schedule[scheduleDay] || []);
  }, [scheduleDay, schedule]);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      const mappedOrders = data.map((o: any) => ({
        id: o._id,
        customer_name: o.customerName,
        customer_phone: o.customerPhone,
        total_amount: o.totalAmount,
        status: o.status,
        payment_status: o.paymentStatus,
        created_at: o.createdAt,
        notes: o.notes,
        order_items: o.orderItems.map((i: any) => ({
          item_name: i.name,
          quantity: i.quantity,
          item_price: i.price
        }))
      }));
      setOrders(mappedOrders);
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      const mappedUsers = data.map((u: any) => ({
        id: u._id,
        username: u.username,
        phone: u.phone,
        created_at: u.createdAt,
        role: u.role
      }));
      setUsers(mappedUsers);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  const advanceOrder = async (orderId: string, currentStatus: OrderStatus) => {
    const currentIndex = statusFlow.indexOf(currentStatus);
    if (currentIndex === -1 || currentIndex >= statusFlow.length - 1) return;
    const nextStatus = statusFlow[currentIndex + 1];
    try {
      await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Order moved to ${nextStatus}`);
      fetchOrders();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleLogout = async () => { await signOut(); navigate("/"); };

  const filteredOrders = orders.filter(o => {
    const customerName = (o.customer_name ?? "").toLowerCase();
    const search = (searchOrders ?? "").toLowerCase();

    const matchesSearch =
      customerName.includes(search) ||
      (o.id ?? "").slice(0, 8).includes(search);

    const matchesStatus =
      filterStatus === "all" || o.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter(u => (u.username || "").toLowerCase().includes(searchUsers.toLowerCase()));

  const stats = {
    totalOrders: orders.length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.total_amount, 0),
    pending: orders.filter(o => o.status === "pending").length,
    totalUsers: users.length,
  };

  const openEditDialog = (item?: any) => {
    if (item) {
      setEditForm({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        isAvailable: item.isAvailable,
        isVegetarian: item.isVegetarian,
        isSpicy: item.isSpicy,
        preparationTime: item.preparationTime,
        calories: item.calories,
      });
      setIsNew(false);
    } else {
      setEditForm({ ...emptyForm });
      setIsNew(true);
    }
    setEditDialogOpen(true);
  };

  const handleSaveItem = async () => {
    if (!editForm.name || !editForm.price) { toast.error("Name and price are required"); return; }
    try {
      if (isNew) {
        const { id, ...rest } = editForm;
        await createItem.mutateAsync(rest);
        toast.success("Item created!");
      } else {
        await updateItem.mutateAsync(editForm);
        toast.success("Item updated!");
      }
      setEditDialogOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save item");
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await deleteItem.mutateAsync(id);
      toast.success("Item deleted");
    } catch {
      toast.error("Failed to delete item");
    }
  };

  const handleToggleAvailability = async (id: string, current: boolean) => {
    try {
      await updateItem.mutateAsync({ id, isAvailable: !current });
      toast.success(`Item ${!current ? "available" : "unavailable"}`);
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleSaveSchedule = async () => {
    try {
      await setDayItems.mutateAsync({ day: scheduleDay, itemIds: dayItemIds });
      toast.success(`${scheduleDay} schedule updated!`);
    } catch {
      toast.error("Failed to update schedule");
    }
  };

  const toggleDayItem = (itemId: string) => {
    setDayItemIds(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);
  };

  if (loading || menuLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">Waiilo Admin</h1>
        <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" /> Logout</Button>
      </header>

      <div className="container py-6 max-w-6xl">
        <Tabs defaultValue="dashboard">
          <TabsList className="w-full grid grid-cols-5 mb-6">
            <TabsTrigger value="dashboard"><LayoutDashboard className="w-4 h-4 mr-1.5" />Dashboard</TabsTrigger>
            <TabsTrigger value="orders"><ShoppingBag className="w-4 h-4 mr-1.5" />Orders</TabsTrigger>
            <TabsTrigger value="menu"><UtensilsCrossed className="w-4 h-4 mr-1.5" />Menu</TabsTrigger>
            <TabsTrigger value="schedule"><Calendar className="w-4 h-4 mr-1.5" />Schedule</TabsTrigger>
            <TabsTrigger value="users"><Users className="w-4 h-4 mr-1.5" />Users</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={<ShoppingBag className="w-5 h-5" />} label="Total Orders" value={stats.totalOrders} />
              <StatCard icon={<IndianRupee className="w-5 h-5" />} label="Revenue" value={`₹${stats.revenue}`} />
              <StatCard icon={<Clock className="w-5 h-5" />} label="Pending" value={stats.pending} />
              <StatCard icon={<Users className="w-5 h-5" />} label="Users" value={stats.totalUsers} />
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search orders..." value={searchOrders} onChange={e => setSearchOrders(e.target.value)} className="pl-9" />
              </div>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border border-border rounded-md px-3 py-2 bg-background text-sm">
                <option value="all">All Status</option>
                {statusFlow.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="rounded-xl border border-border overflow-hidden bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Items</TableHead>
                    <TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No orders found</TableCell></TableRow>
                  ) : filteredOrders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs">#{order.id.slice(0, 8).toUpperCase()}</TableCell>
                      <TableCell><div className="font-medium">{order.customer_name}</div><div className="text-xs text-muted-foreground">{order.customer_phone}</div></TableCell>
                      <TableCell><div className="text-sm">{order.order_items.map((i, idx) => <span key={idx}>{i.quantity}x {i.item_name}{idx < order.order_items.length - 1 ? ", " : ""}</span>)}</div></TableCell>
                      <TableCell className="font-semibold">₹{order.total_amount}</TableCell>
                      <TableCell><Badge className={statusColors[order.status]}>{order.status}</Badge></TableCell>
                      <TableCell>
                        {order.status !== "completed" && order.status !== "cancelled" && (
                          <Button size="sm" variant="outline" onClick={() => advanceOrder(order.id, order.status)}>
                            <ArrowRight className="w-4 h-4 mr-1" />
                            {statusFlow[statusFlow.indexOf(order.status) + 1]?.charAt(0).toUpperCase() + statusFlow[statusFlow.indexOf(order.status) + 1]?.slice(1)}
                          </Button>
                        )}
                        {order.status === "completed" && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Menu Tab */}
          <TabsContent value="menu">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg">Menu Items</h2>
              <Button onClick={() => openEditDialog()} size="sm"><Plus className="w-4 h-4 mr-1" />Add Item</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map(item => (
                <div key={item.id} className="bg-card rounded-xl p-4 border border-border flex gap-4 items-center">
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">₹{item.price}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-xs font-medium">{item.rating?.toFixed(1) || "0.0"}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">({item.reviewCount || 0} reviews)</span>
                    </div>
                    <div className="flex gap-1 mt-1">
                      {item.isVegetarian && <Badge variant="outline" className="text-xs">Veg</Badge>}
                      {item.isSpicy && <Badge variant="outline" className="text-xs">Spicy</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Switch checked={item.isAvailable} onCheckedChange={() => handleToggleAvailability(item.id, item.isAvailable)} />
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEditDialog(item)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleDeleteItem(item.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Select value={scheduleDay} onValueChange={setScheduleDay}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {days.map(d => <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={handleSaveSchedule} disabled={setDayItems.isPending}>
                  {setDayItems.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                  Save Schedule
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {menuItems.map(item => (
                  <label key={item.id} className="flex items-center gap-3 bg-card rounded-xl p-3 border border-border cursor-pointer hover:bg-accent/50 transition-colors">
                    <Checkbox checked={dayItemIds.includes(item.id)} onCheckedChange={() => toggleDayItem(item.id)} />
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium truncate block">{item.name}</span>
                      <span className="text-xs text-muted-foreground">₹{item.price}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="relative mb-4 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search users..." value={searchUsers} onChange={e => setSearchUsers(e.target.value)} className="pl-9" />
            </div>
            <div className="rounded-xl border border-border overflow-hidden bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead><TableHead>Phone</TableHead><TableHead>Role</TableHead><TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No users found</TableCell></TableRow>
                  ) : filteredUsers.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.username || "—"}</TableCell>
                      <TableCell>{user.phone || "—"}</TableCell>
                      <TableCell><Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(user.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNew ? "Add Menu Item" : "Edit Menu Item"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price (₹)</Label>
                <Input type="number" value={editForm.price} onChange={e => setEditForm(p => ({ ...p, price: Number(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={editForm.category} onValueChange={v => setEditForm(p => ({ ...p, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input value={editForm.image} onChange={e => setEditForm(p => ({ ...p, image: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prep Time (min)</Label>
                <Input type="number" value={editForm.preparationTime} onChange={e => setEditForm(p => ({ ...p, preparationTime: Number(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label>Calories</Label>
                <Input type="number" value={editForm.calories ?? ""} onChange={e => setEditForm(p => ({ ...p, calories: e.target.value ? Number(e.target.value) : undefined }))} />
              </div>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2"><Checkbox checked={editForm.isVegetarian} onCheckedChange={c => setEditForm(p => ({ ...p, isVegetarian: !!c }))} />Vegetarian</label>
              <label className="flex items-center gap-2"><Checkbox checked={editForm.isSpicy} onCheckedChange={c => setEditForm(p => ({ ...p, isSpicy: !!c }))} />Spicy</label>
              <label className="flex items-center gap-2"><Checkbox checked={editForm.isAvailable} onCheckedChange={c => setEditForm(p => ({ ...p, isAvailable: !!c }))} />Available</label>
            </div>
            <Button className="w-full" onClick={handleSaveItem} disabled={createItem.isPending || updateItem.isPending}>
              {(createItem.isPending || updateItem.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {isNew ? "Create Item" : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) => (
  <div className="bg-card rounded-xl p-5 border border-border">
    <div className="flex items-center gap-2 text-muted-foreground mb-2">{icon}<span className="text-sm">{label}</span></div>
    <p className="font-display text-2xl font-bold">{value}</p>
  </div>
);

export default Admin;
