import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { cartService } from "../../services/cartService";
import { paymentService } from "../../services/paymentService";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/ui/FormField";
import { EmptyState } from "../../components/ui/EmptyState";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { formatCurrency } from "../../utils/helpers";

const CheckoutPage = () => {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [shippingInfo, setShippingInfo] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: "Kathmandu",
    note: "",
  });

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true);
        const response = await cartService.getCart();
        setCart(response.cart);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load cart");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const handleChange = (event) => {
    setShippingInfo((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const response = await paymentService.initiateKhalti({ shippingInfo });
      toast.success("Redirecting to Khalti payment");
      window.location.href = response.paymentUrl;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to start payment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Preparing checkout..." />;
  }

  if (!cart?.items?.length) {
    return (
      <div className="page-section">
        <div className="container-shell">
          <EmptyState
            title="Your cart is empty"
            description="Add items to your cart before starting checkout."
            action={
              <Link to="/store" className="btn-primary">
                Go to store
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-section">
      <div className="container-shell grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
        <form onSubmit={handleCheckout} className="card-panel space-y-5 p-6">
          <div>
            <p className="soft-label">Checkout</p>
            <h1 className="mt-2 text-4xl font-black text-ink">Shipping information</h1>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Full name"
              name="fullName"
              value={shippingInfo.fullName}
              onChange={handleChange}
              placeholder="Recipient name"
              required
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={shippingInfo.email}
              onChange={handleChange}
              placeholder="Recipient email"
              required
            />
            <FormField
              label="Phone"
              name="phone"
              value={shippingInfo.phone}
              onChange={handleChange}
              placeholder="Phone number"
              required
            />
            <FormField
              label="City"
              name="city"
              value={shippingInfo.city}
              onChange={handleChange}
              placeholder="City"
              required
            />
            <div className="md:col-span-2">
              <FormField
                label="Address"
                name="address"
                value={shippingInfo.address}
                onChange={handleChange}
                placeholder="Delivery address"
                required
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Order note"
                name="note"
                value={shippingInfo.note}
                onChange={handleChange}
                placeholder="Optional note"
                as="textarea"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Redirecting..." : "Pay with Khalti"}
          </button>
        </form>

        <div className="card-panel h-fit p-6">
          <p className="soft-label">Summary</p>
          <h2 className="mt-2 text-3xl font-black text-ink">{formatCurrency(cart.subtotal)}</h2>
          <div className="mt-6 space-y-3">
            {cart.items.map((item) => (
              <div key={item.product?._id || item.product} className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="text-sm text-muted">Qty {item.quantity}</p>
                </div>
                <p className="font-semibold text-ink">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
