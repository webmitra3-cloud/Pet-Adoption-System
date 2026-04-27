import { useEffect, useState } from "react";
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
      const response = await productService.getProducts({ limit: 50 });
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

  const handleDelete = async (id) => {
    try {
      await productService.remove(id);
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
      <div>
        <p className="soft-label">Products</p>
        <h1 className="section-title">Manage all store products</h1>
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
          { key: "price", label: "Price", render: (product) => formatCurrency(product.price) },
          {
            key: "vendor",
            label: "Vendor",
            render: (product) => product.vendor?.organizationName || product.vendor?.name,
          },
          {
            key: "status",
            label: "Status",
            render: (product) => <StatusBadge value={product.status} />,
          },
        ]}
        data={products}
        emptyTitle="No products found"
        emptyDescription="Product listings will appear here."
        actions={(product) => (
          <button
            type="button"
            onClick={() => handleDelete(product._id)}
            className="text-sm font-semibold text-rose-600"
          >
            Delete
          </button>
        )}
      />
    </div>
  );
};

export default ManageProductsPage;
