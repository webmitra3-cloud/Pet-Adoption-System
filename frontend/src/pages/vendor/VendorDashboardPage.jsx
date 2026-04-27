import { useEffect, useState } from "react";
import { MdInventory2, MdPaid, MdPets, MdShoppingCart } from "react-icons/md";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import toast from "react-hot-toast";
import { dashboardService } from "../../services/dashboardService";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/helpers";

const pieColors = ["#dd6b3d", "#5d7c68", "#f3b648", "#85a892", "#f19d79"];

const VendorDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const response = await dashboardService.getVendor();
        setData(response);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading vendor dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="soft-label">Vendor dashboard</p>
        <h1 className="section-title">Your store and adoption overview</h1>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={MdPets} label="Total pets" value={data.stats.petCount} />
        <StatCard icon={MdInventory2} label="Products" value={data.stats.productCount} />
        <StatCard icon={MdShoppingCart} label="Orders" value={data.stats.orderCount} />
        <StatCard icon={MdPaid} label="Sales" value={formatCurrency(data.stats.totalSales)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <div className="card-panel p-6">
          <div className="mb-5">
            <p className="soft-label">Monthly sales</p>
            <h2 className="text-2xl font-black text-ink">Sales performance</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3dfcf" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#dd6b3d" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-panel p-6">
          <div className="mb-5">
            <p className="soft-label">Order status</p>
            <h2 className="text-2xl font-black text-ink">Current distribution</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.charts.ordersByStatus} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95}>
                  {data.charts.ordersByStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-panel p-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="soft-label">Recent orders</p>
            <h2 className="text-2xl font-black text-ink">Latest customer activity</h2>
          </div>
          <div className="flex gap-3">
            <StatusBadge value="paid" />
            <StatusBadge value="processing" />
          </div>
        </div>

        <div className="space-y-4">
          {data.recentOrders.map((order) => (
            <div key={order._id} className="flex flex-col gap-3 rounded-2xl border border-orange-100 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-ink">{order.user?.name}</p>
                <p className="text-sm text-muted">
                  {order.trackingCode} • {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <StatusBadge value={order.paymentStatus} />
                <StatusBadge value={order.orderStatus} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardPage;
