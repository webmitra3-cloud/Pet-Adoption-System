import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { petService } from "../../services/petService";
import { FormField } from "../../components/ui/FormField";
import { ImageUploadField } from "../../components/ui/ImageUploadField";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

const initialForm = {
  name: "",
  type: "dog",
  breed: "",
  age: "",
  gender: "unknown",
  size: "",
  color: "",
  healthStatus: "",
  vaccinationStatus: "",
  adoptionFee: 0,
  description: "",
  location: "",
  status: "available",
};

const PetFormPage = () => {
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

    const loadPet = async () => {
      try {
        setLoading(true);
        const response = await petService.getPet(id);
        const { pet } = response;
        setForm({
          name: pet.name || "",
          type: pet.type || "dog",
          breed: pet.breed || "",
          age: pet.age || "",
          gender: pet.gender || "unknown",
          size: pet.size || "",
          color: pet.color || "",
          healthStatus: pet.healthStatus || "",
          vaccinationStatus: pet.vaccinationStatus || "",
          adoptionFee: pet.adoptionFee || 0,
          description: pet.description || "",
          location: pet.location || "",
          status: pet.status || "available",
        });
        setExistingImages(pet.images || []);
        setSelectedImages([]);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load pet");
      } finally {
        setLoading(false);
      }
    };

    loadPet();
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
        await petService.update(id, payload);
        toast.success("Pet updated successfully");
      } else {
        await petService.create(payload);
        toast.success("Pet created successfully");
      }

      navigate("/vendor/pets");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save pet");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading pet form..." />;
  }

  return (
    <form onSubmit={handleSubmit} className="card-panel space-y-5 p-6 md:p-8">
      <div>
        <p className="soft-label">Pet form</p>
        <h1 className="section-title">{isEdit ? "Edit pet" : "Add a new pet"}</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name" name="name" value={form.name} onChange={handleChange} required />
        <FormField
          label="Type"
          name="type"
          value={form.type}
          onChange={handleChange}
          as="select"
          options={[
            { label: "Dog", value: "dog" },
            { label: "Cat", value: "cat" },
            { label: "Rabbit", value: "rabbit" },
            { label: "Bird", value: "bird" },
          ]}
        />
        <FormField label="Breed" name="breed" value={form.breed} onChange={handleChange} />
        <FormField label="Age" name="age" value={form.age} onChange={handleChange} />
        <FormField
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={handleChange}
          as="select"
          options={[
            { label: "Unknown", value: "unknown" },
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
          ]}
        />
        <FormField label="Size" name="size" value={form.size} onChange={handleChange} />
        <FormField label="Color" name="color" value={form.color} onChange={handleChange} />
        <FormField label="Health status" name="healthStatus" value={form.healthStatus} onChange={handleChange} />
        <FormField
          label="Vaccination status"
          name="vaccinationStatus"
          value={form.vaccinationStatus}
          onChange={handleChange}
        />
        <FormField label="Adoption fee" name="adoptionFee" type="number" value={form.adoptionFee} onChange={handleChange} />
        <FormField label="Location" name="location" value={form.location} onChange={handleChange} />
        <FormField
          label="Status"
          name="status"
          value={form.status}
          onChange={handleChange}
          as="select"
          options={[
            { label: "Available", value: "available" },
            { label: "Pending", value: "pending" },
            { label: "Adopted", value: "adopted" },
          ]}
        />
        <div className="md:col-span-2">
          <ImageUploadField
            label="Pet images"
            files={selectedImages}
            setFiles={setSelectedImages}
            existingUrls={existingImages}
            setExistingUrls={setExistingImages}
            multiple
            helperText="Upload pet photos directly from your desktop."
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
        {submitting ? "Saving..." : isEdit ? "Update pet" : "Create pet"}
      </button>
    </form>
  );
};

export default PetFormPage;
