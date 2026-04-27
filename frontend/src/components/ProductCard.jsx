import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { formatCurrency } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";
import { cartService } from "../services/cartService";
import { StatusBadge } from "./ui/StatusBadge";
import { getImageSrc } from "../utils/image";

export const ProductCard = ({ product }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [addingToCart, setAddingToCart] = useState(false);

  const canAddToCart =
    isAuthenticated && user?.role === "user" && product.status === "active" && product.stock > 0;

  const handleAddToCart = async () => {
    try {
      setAddingToCart(true);
      await cartService.addItem({ productId: product._id, quantity: 1 });
      toast.success("Product added to cart");
      navigate("/cart", { state: { addedProductId: product._id } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add product to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <article className="card-panel overflow-hidden">
      <img
        src={getImageSrc(product.images?.[0])}
        alt={product.name}
        className="h-56 w-full object-cover"
      />
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-ink">{product.name}</h3>
            <p className="mt-1 text-sm text-muted">{product.category}</p>
          </div>
          <StatusBadge value={product.status} />
        </div>
        <p className="line-clamp-3 text-sm leading-6 text-muted">{product.description}</p>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold text-primary">{formatCurrency(product.price)}</p>
            <p className="text-sm text-muted">Stock: {product.stock}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {canAddToCart ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className="btn-primary !px-4 !py-2"
                disabled={addingToCart}
              >
                {addingToCart ? "Adding..." : "Add to cart"}
              </button>
            ) : null}
            <Link to={`/products/${product._id}`} className="btn-secondary !px-4 !py-2">
              View product
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
