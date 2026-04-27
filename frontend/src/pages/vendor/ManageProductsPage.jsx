import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { productService } from "../../services/productService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatCurrency } from "../../utils/helpers";

const ManageProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getMine();
      setProducts(response.products);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (productId) => {
    try {
      await productService.remove(productId);
      toast.success("Product deleted successfully");
      loadProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete product");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading products..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="soft-label">Products</p>
          <h1 className="section-title">Manage store products</h1>
        </div>
        <Link to="/vendor/products/new" className="btn-primary w-fit">
          Add product
        </Link>
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
          {
            key: "price",
            label: "Price",
            render: (product) => formatCurrency(product.price),
          },
          { key: "stock", label: "Stock" },
          {
            key: "status",
            label: "Status",
            render: (product) => <StatusBadge value={product.status} />,
          },
        ]}
        data={products}
        emptyTitle="No products yet"
        emptyDescription="Create your first pet product listing to see it here."
        actions={(product) => (
          <div className="flex gap-4">
            <Link to={`/vendor/products/${product._id}/edit`} className="text-sm font-semibold text-primary">
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(product._id)}
              className="text-sm font-semibold text-rose-600"
            >
              Delete
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default ManageProductsPage;
