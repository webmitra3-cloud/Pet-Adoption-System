import { useEffect, useState } from "react";
import { productService } from "../../services/productService";
import { ProductCard } from "../../components/ProductCard";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { EmptyState } from "../../components/ui/EmptyState";

const StorePage = () => {
  const [filters, setFilters] = useState({
    search: "",
    category: "",
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getProducts(filters);
      setProducts(response.products);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (event) => {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    loadProducts();
  };

  return (
    <div className="page-section">
      <div className="container-shell space-y-8">
        <div className="max-w-3xl">
          <p className="soft-label">Store</p>
          <h1 className="section-title">Shop pet care essentials</h1>
          <p className="mt-3 muted-copy">
            Products are sold here by approved vendors, while pets remain adoption-only throughout
            the platform.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-panel grid gap-4 p-5 md:grid-cols-3">
          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            className="input-field"
            placeholder="Search products"
          />
          <input
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="input-field"
            placeholder="Category"
          />
          <button type="submit" className="btn-primary">
            Apply filters
          </button>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : products.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No products found"
            description="Try a different keyword or category to see available pet products."
          />
        )}
      </div>
    </div>
  );
};

export default StorePage;
