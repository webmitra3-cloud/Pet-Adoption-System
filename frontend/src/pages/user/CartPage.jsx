import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { cartService } from "../../services/cartService";
import { formatCurrency } from "../../utils/helpers";
import { EmptyState } from "../../components/ui/EmptyState";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { getImageSrc } from "../../utils/image";

const getCartItemId = (item) => item.product?._id || item.product;

const CartPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const addedProductId = location.state?.addedProductId || "";
  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const recentlyAddedItem = cart?.items?.find((item) => String(getCartItemId(item)) === String(addedProductId));

  const loadCart = async () => {
    try {
      setLoading(true);
      const response = await cartService.getCart();
      const nextCart = response.cart || { items: [], subtotal: 0 };

      if (import.meta.env.DEV) {
        console.debug("[cart] fetched cart response", response);
      }

      setCart(nextCart);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [addedProductId]);

  useEffect(() => {
    if (import.meta.env.DEV && cart) {
      console.debug("[cart] render state", cart);
    }
  }, [cart]);

  const handleQuantity = async (productId, quantity) => {
    try {
      const response = await cartService.updateItem(productId, { quantity });
      setCart(response.cart);
      toast.success("Cart updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update cart");
    }
  };

  const handleRemove = async (productId) => {
    try {
      const response = await cartService.removeItem(productId);
      setCart(response.cart);
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove item");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your cart..." />;
  }

  if (!cart?.items?.length) {
    return (
      <div className="page-section">
        <div className="container-shell">
          <EmptyState
            title="Your cart is empty"
            description="Add a few pet products from the store before starting order processing."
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
      <div className="container-shell grid gap-8 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="space-y-5">
          <div>
            <p className="soft-label">My cart</p>
            <h1 className="section-title">Review your products before checkout</h1>
            <p className="mt-2 text-sm text-muted">
              {itemCount} {itemCount === 1 ? "item is" : "items are"} in your cart and ready for order
              processing.
            </p>
          </div>

          {recentlyAddedItem ? (
            <div className="rounded-[1.75rem] border border-primary/20 bg-primary/5 p-5">
              <p className="soft-label text-primary">Recently added</p>
              <h2 className="mt-2 text-2xl font-black text-ink">
                {recentlyAddedItem.name || recentlyAddedItem.product?.name || "Product"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                This item has been added to your cart. Review the quantity below, then start order
                processing when you are ready.
              </p>
            </div>
          ) : null}

          {cart.items.map((item) => {
            const productId = getCartItemId(item);
            const isRecentlyAdded = String(productId) === String(addedProductId);

            return (
              <div
                key={productId}
                className={`card-panel flex flex-col gap-4 p-5 md:flex-row ${
                  isRecentlyAdded ? "border-primary/30 ring-2 ring-primary/10" : ""
                }`}
              >
                <img
                  src={getImageSrc(item.image || item.product?.images?.[0])}
                  alt={item.name || item.product?.name || "Cart item"}
                  className="h-28 w-full rounded-2xl object-cover md:w-32"
                />
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-ink">{item.name || item.product?.name || "Product"}</h3>
                    <p className="text-sm text-muted">
                      {item.product?.vendor?.organizationName || item.product?.vendor?.name || "Vendor"}
                    </p>
                    <p className="mt-1 text-sm text-muted">Unit price: {formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleQuantity(productId, item.quantity - 1)}
                        className="rounded-full border border-orange-100 px-3 py-1 text-sm font-semibold"
                      >
                        -
                      </button>
                      <span className="text-sm font-semibold text-ink">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleQuantity(productId, item.quantity + 1)}
                        className="rounded-full border border-orange-100 px-3 py-1 text-sm font-semibold"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-lg font-black text-primary">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemove(productId)}
                        className="text-sm font-semibold text-rose-600"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card-panel h-fit p-6">
          <p className="soft-label">Order summary</p>
          <h2 className="mt-2 text-3xl font-black text-ink">{formatCurrency(cart.subtotal)}</h2>
          <p className="mt-2 text-sm font-semibold text-ink">
            {itemCount} {itemCount === 1 ? "item" : "items"} selected
          </p>
          <p className="mt-3 text-sm leading-6 text-muted">
            Orders are created after Khalti payment is verified successfully.
          </p>
          <button type="button" onClick={() => navigate("/checkout")} className="btn-primary mt-6 w-full">
            Start order processing
          </button>
          <Link to="/store" className="btn-secondary mt-3 w-full text-center">
            Add more items
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
