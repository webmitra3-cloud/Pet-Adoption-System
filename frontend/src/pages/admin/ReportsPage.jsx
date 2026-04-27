import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { dashboardService } from "../../services/dashboardService";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { formatCurrency } from "../../utils/helpers";

const colors = ["#dd6b3d", "#5d7c68", "#f3b648", "#f19d79", "#85a892"];

const ReportsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        const response = await dashboardService.getAdmin();
        setData(response);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load reports");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading reports..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Reports</p>
        <h1 className="section-title">Analytics snapshot for the full platform</h1>
        <p className="mt-3 text-sm text-muted">
          Total sales: <span className="font-bold text-ink">{formatCurrency(data.stats.totalSales)}</span>
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-panel p-6">
          <div className="mb-5">
            <p className="soft-label">Sales line</p>
            <h2 className="text-2xl font-black text-ink">Monthly performance</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.charts.monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3dfcf" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#5d7c68" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-panel p-6">
          <div className="mb-5">
            <p className="soft-label">Order statuses</p>
            <h2 className="text-2xl font-black text-ink">System distribution</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.charts.ordersByStatus} dataKey="value" nameKey="name" outerRadius={100}>
                  {data.charts.ordersByStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
