import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { orderService } from "../../services/orderService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/helpers";

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const response = await orderService.getMine();
        setOrders(response.orders);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading orders..." />;
  }

  return (
    <div className="page-section">
      <div className="container-shell space-y-6">
        <div>
          <p className="soft-label">My orders</p>
          <h1 className="section-title">Track your product orders</h1>
        </div>
        <DataTable
          columns={[
            {
              key: "trackingCode",
              label: "Tracking",
              render: (order) => (
                <div>
                  <p className="font-semibold text-ink">{order.trackingCode}</p>
                  <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                </div>
              ),
            },
            {
              key: "vendor",
              label: "Vendor",
              render: (order) => order.vendor?.organizationName || order.vendor?.name,
            },
            {
              key: "totalAmount",
              label: "Amount",
              render: (order) => formatCurrency(order.totalAmount),
            },
            {
              key: "paymentStatus",
              label: "Payment",
              render: (order) => <StatusBadge value={order.paymentStatus} />,
            },
            {
              key: "orderStatus",
              label: "Order Status",
              render: (order) => <StatusBadge value={order.orderStatus} />,
            },
          ]}
          data={orders}
          emptyTitle="No orders yet"
          emptyDescription="Complete your first product purchase to see it here."
          actions={(order) => (
            <Link
              to={`/orders/tracking?code=${order.trackingCode}`}
              className="text-sm font-semibold text-primary"
            >
              Track order
            </Link>
          )}
        />
      </div>
    </div>
  );
};

export default MyOrdersPage;
