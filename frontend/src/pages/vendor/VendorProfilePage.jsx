import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/ui/FormField";
import { ImageUploadField } from "../../components/ui/ImageUploadField";

const VendorProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    avatar: user?.avatar || "",
    bio: user?.bio || "",
    organizationName: user?.organizationName || "",
    latitude:
      user?.locationCoordinates?.latitude !== undefined
        ? String(user.locationCoordinates.latitude)
        : "",
    longitude:
      user?.locationCoordinates?.longitude !== undefined
        ? String(user.locationCoordinates.longitude)
        : "",
    password: "",
  });
  const [existingAvatar, setExistingAvatar] = useState(user?.avatar ? [user.avatar] : []);
  const [avatarFiles, setAvatarFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported in this browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        }));
        toast.success("Current shelter location captured");
      },
      (error) => {
        toast.error(error.message || "Unable to capture your current location");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const payload = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key !== "avatar") {
          payload.append(key, value ?? "");
        }
      });

      payload.append("avatar", existingAvatar[0] || "");

      if (avatarFiles[0]) {
        payload.append("avatarFile", avatarFiles[0]);
      }

      const response = await updateProfile(payload);
      const avatar = response.user?.avatar || "";

      toast.success("Vendor profile updated successfully");
      setForm((current) => ({ ...current, avatar, password: "" }));
      setExistingAvatar(avatar ? [avatar] : []);
      setAvatarFiles([]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update vendor profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-panel space-y-5 p-6 md:p-8">
      <div>
        <p className="soft-label">Vendor profile</p>
        <h1 className="section-title">Update shelter or vendor information</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          label="Contact name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Contact name"
          required
        />
        <FormField
          label="Organization name"
          name="organizationName"
          value={form.organizationName}
          onChange={handleChange}
          placeholder="Shelter or store name"
          required
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          required
        />
        <FormField
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone"
        />
        <div className="md:col-span-2">
          <FormField
            label="Address"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address"
          />
        </div>
        <div className="md:col-span-2 rounded-[1.5rem] border border-orange-100 bg-orange-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">Shelter map location</p>
              <p className="mt-1 text-sm text-muted">
                Save your current GPS location so users can find this shelter with the Near Me
                filter.
              </p>
            </div>
            <button type="button" className="btn-secondary !px-4 !py-2" onClick={handleUseCurrentLocation}>
              Use current location
            </button>
          </div>
          <p className="mt-3 text-sm font-medium text-secondary">
            {form.latitude && form.longitude
              ? `Saved coordinates: ${Number(form.latitude).toFixed(4)}, ${Number(form.longitude).toFixed(4)}`
              : "No GPS location saved yet."}
          </p>
        </div>
        <div className="md:col-span-2">
          <ImageUploadField
            label="Profile image"
            files={avatarFiles}
            setFiles={setAvatarFiles}
            existingUrls={existingAvatar}
            setExistingUrls={setExistingAvatar}
            helperText="Choose your shelter or vendor image from your desktop."
          />
        </div>
        <div className="md:col-span-2">
          <FormField
            label="About your shelter or store"
            name="bio"
            value={form.bio}
            onChange={handleChange}
            placeholder="Write a short description"
            as="textarea"
          />
        </div>
        <div className="md:col-span-2">
          <FormField
            label="New password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Leave blank to keep current password"
          />
        </div>
      </div>
      <button type="submit" className="btn-primary w-full md:w-fit" disabled={submitting}>
        {submitting ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
};

export default VendorProfilePage;
