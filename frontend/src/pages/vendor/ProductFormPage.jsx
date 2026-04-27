import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { productService } from "../../services/productService";
import { FormField } from "../../components/ui/FormField";
import { ImageUploadField } from "../../components/ui/ImageUploadField";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

const initialForm = {
  name: "",
  category: "",
  price: 0,
  stock: 0,
  description: "",
  status: "active",
  discount: 0,
};

const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(initialForm);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        const response = await productService.getProduct(id);
        const { product } = response;
        setForm({
          name: product.name || "",
          category: product.category || "",
          price: product.price || 0,
          stock: product.stock || 0,
          description: product.description || "",
          status: product.status || "active",
          discount: product.discount || 0,
        });
        setExistingImages(product.images || []);
        setSelectedImages([]);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, isEdit]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const payload = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        payload.append(key, value ?? "");
      });

      payload.append("existingImages", JSON.stringify(existingImages));
      selectedImages.forEach((file) => payload.append("images", file));

      if (isEdit) {
        await productService.update(id, payload);
        toast.success("Product updated successfully");
      } else {
        await productService.create(payload);
        toast.success("Product created successfully");
      }

      navigate("/vendor/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading product form..." />;
  }

  return (
    <form onSubmit={handleSubmit} className="card-panel space-y-5 p-6 md:p-8">
      <div>
        <p className="soft-label">Product form</p>
        <h1 className="section-title">{isEdit ? "Edit product" : "Add a new product"}</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Category" name="category" value={form.category} onChange={handleChange} required />
        <FormField label="Price" name="price" type="number" value={form.price} onChange={handleChange} required />
        <FormField label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} required />
        <FormField
          label="Status"
          name="status"
          value={form.status}
          onChange={handleChange}
          as="select"
          options={[
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ]}
        />
        <FormField
          label="Discount (%)"
          name="discount"
          type="number"
          value={form.discount}
          onChange={handleChange}
        />
        <div className="md:col-span-2">
          <ImageUploadField
            label="Product images"
            files={selectedImages}
            setFiles={setSelectedImages}
            existingUrls={existingImages}
            setExistingUrls={setExistingImages}
            multiple
            helperText="Upload product photos directly from your desktop."
          />
        </div>
        <div className="md:col-span-2">
          <FormField
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            as="textarea"
            required
          />
        </div>
      </div>
      <button type="submit" className="btn-primary w-full md:w-fit" disabled={submitting}>
        {submitting ? "Saving..." : isEdit ? "Update product" : "Create product"}
      </button>
    </form>
  );
};

export default ProductFormPage;
