import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { orderService } from "../../services/orderService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency } from "../../utils/helpers";

const statuses = ["processing", "shipped", "delivered", "cancelled"];

const ManageOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getVendor();
      setOrders(response.orders);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      await orderService.updateStatus(id, { orderStatus });
      toast.success("Order updated successfully");
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update order");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading vendor orders..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Orders</p>
        <h1 className="section-title">Manage customer orders</h1>
      </div>
      <DataTable
        columns={[
          { key: "trackingCode", label: "Tracking" },
          {
            key: "user",
            label: "Customer",
            render: (order) => order.user?.name,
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
        emptyDescription="Once users buy your products, their orders will appear here."
        actions={(order) => (
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => updateStatus(order._id, status)}
                className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold capitalize text-ink"
              >
                {status}
              </button>
            ))}
          </div>
        )}
      />
    </div>
  );
};

export default ManageOrdersPage;
