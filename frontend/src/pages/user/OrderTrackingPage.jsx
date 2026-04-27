import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { orderService } from "../../services/orderService";
import { FormField } from "../../components/ui/FormField";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency, formatDate, formatDateTime } from "../../utils/helpers";

const OrderTrackingPage = () => {
  const [searchParams] = useSearchParams();
  const [trackingCode, setTrackingCode] = useState(searchParams.get("code") || "");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (event) => {
    event?.preventDefault();

    if (!trackingCode.trim()) return;

    try {
      setLoading(true);
      const response = await orderService.track(trackingCode.trim().toUpperCase());
      setOrder(response.order);
    } catch (error) {
      setOrder(null);
      toast.error(error.response?.data?.message || "Tracking code not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (trackingCode) {
      handleTrack();
    }
  }, []);

  return (
    <div className="page-section">
      <div className="container-shell space-y-8">
        <div>
          <p className="soft-label">Order tracking</p>
          <h1 className="section-title">Track an order by code</h1>
        </div>

        <form onSubmit={handleTrack} className="card-panel flex flex-col gap-4 p-6 md:flex-row">
          <div className="flex-1">
            <FormField
              label="Tracking code"
              name="trackingCode"
              value={trackingCode}
              onChange={(event) => setTrackingCode(event.target.value)}
              placeholder="PAW-XXXXXX-123456"
            />
          </div>
          <button type="submit" className="btn-primary md:mt-8">
            {loading ? "Checking..." : "Track"}
          </button>
        </form>

        {order ? (
          <div className="card-panel space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="soft-label">Tracking result</p>
                <h2 className="mt-2 text-3xl font-black text-ink">{order.trackingCode}</h2>
                <p className="mt-2 text-sm text-muted">
                  Ordered on {formatDate(order.createdAt)} • Last updated {formatDateTime(order.updatedAt)}
                </p>
              </div>
              <div className="flex gap-3">
                <StatusBadge value={order.paymentStatus} />
                <StatusBadge value={order.orderStatus} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-orange-50 p-5">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-secondary">Vendor</p>
                <p className="mt-2 text-lg font-bold text-ink">
                  {order.vendor?.organizationName || order.vendor?.name}
                </p>
              </div>
              <div className="rounded-2xl bg-orange-50 p-5">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-secondary">Total</p>
                <p className="mt-2 text-lg font-bold text-ink">{formatCurrency(order.totalAmount)}</p>
              </div>
            </div>

            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={`${item.name}-${index}`} className="rounded-2xl border border-orange-100 bg-white p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-ink">{item.name}</p>
                      <p className="text-sm text-muted">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-ink">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default OrderTrackingPage;
