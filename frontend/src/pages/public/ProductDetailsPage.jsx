import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { productService } from "../../services/productService";
import { cartService } from "../../services/cartService";
import { conversationService } from "../../services/conversationService";
import { useAuth } from "../../context/AuthContext";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { FormField } from "../../components/ui/FormField";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency } from "../../utils/helpers";
import { getImageSrc } from "../../utils/image";

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [chatMessage, setChatMessage] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const response = await productService.getProduct(id);
        setProduct(response.product);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    const normalizedQuantity = Math.max(1, Math.min(product.stock || 1, Number(quantity) || 1));

    try {
      setAddingToCart(true);
      await cartService.addItem({ productId: product._id, quantity: normalizedQuantity });
      toast.success("Product added to cart");
      navigate("/cart", { state: { addedProductId: product._id } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add product to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleMessageSubmit = async (event) => {
    event.preventDefault();

    try {
      await conversationService.create({
        participantId: product.vendor?._id,
        productId: product._id,
        message: chatMessage,
      });
      toast.success("Conversation started successfully");
      setChatMessage("");
      navigate("/messages");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to start conversation");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading product details..." />;
  }

  if (!product) {
    return null;
  }

  return (
    <div className="page-section">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[1.05fr,0.95fr]">
          <div className="card-panel overflow-hidden">
            <img
              src={getImageSrc(product.images?.[0])}
              alt={product.name}
              className="h-[520px] w-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <div className="card-panel p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="soft-label">{product.category}</p>
                  <h1 className="mt-2 text-4xl font-black text-ink">{product.name}</h1>
                </div>
                <StatusBadge value={product.status} />
              </div>
              <p className="mt-5 text-lg font-black text-primary">{formatCurrency(product.price)}</p>
              <p className="mt-2 text-sm text-muted">Stock available: {product.stock}</p>
              <p className="mt-6 text-sm leading-7 text-muted">{product.description}</p>
            </div>

            <div className="card-panel p-6">
              <p className="soft-label">Vendor</p>
              <h2 className="mt-2 text-2xl font-black text-ink">
                {product.vendor?.organizationName || product.vendor?.name}
              </h2>
              <p className="mt-2 text-sm text-muted">{product.vendor?.email}</p>
              <p className="text-sm text-muted">{product.vendor?.phone}</p>
            </div>

            {isAuthenticated && user?.role === "user" ? (
              <>
                <div className="card-panel space-y-5 p-6">
                  <div>
                    <p className="soft-label">Buy product</p>
                    <h3 className="mt-2 text-2xl font-black text-ink">Add this item to your cart</h3>
                  </div>
                  <FormField
                    label="Quantity"
                    name="quantity"
                    type="number"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        Math.max(1, Math.min(product.stock || 1, Number(event.target.value) || 1))
                      )
                    }
                    placeholder="Quantity"
                  />
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="btn-primary w-full"
                    disabled={addingToCart || product.stock <= 0}
                  >
                    {product.stock <= 0 ? "Out of stock" : addingToCart ? "Adding..." : "Add to cart"}
                  </button>
                </div>

                <form onSubmit={handleMessageSubmit} className="card-panel space-y-5 p-6">
                  <div>
                    <p className="soft-label">Message vendor</p>
                    <h3 className="mt-2 text-2xl font-black text-ink">Ask about this product</h3>
                  </div>
                  <FormField
                    label="Message"
                    name="chatMessage"
                    value={chatMessage}
                    onChange={(event) => setChatMessage(event.target.value)}
                    placeholder="Write your message"
                    as="textarea"
                    required
                  />
                  <button type="submit" className="btn-secondary w-full">
                    Start conversation
                  </button>
                </form>
              </>
            ) : (
              <div className="card-panel space-y-4 p-6">
                <h3 className="text-2xl font-black text-ink">Ready to order?</h3>
                <p className="text-sm leading-6 text-muted">
                  Login as a user to add items to your cart, checkout with Khalti, or message the vendor.
                </p>
                <Link to="/login" className="btn-primary w-full">
                  Login as user
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;


