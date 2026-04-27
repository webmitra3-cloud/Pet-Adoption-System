import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/ui/FormField";
import { ImageUploadField } from "../../components/ui/ImageUploadField";

const AdminProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    avatar: user?.avatar || "",
    bio: user?.bio || "",
    password: "",
  });
  const [existingAvatar, setExistingAvatar] = useState(user?.avatar ? [user.avatar] : []);
  const [avatarFiles, setAvatarFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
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

      toast.success("Admin profile updated successfully");
      setForm((current) => ({ ...current, avatar, password: "" }));
      setExistingAvatar(avatar ? [avatar] : []);
      setAvatarFiles([]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update admin profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-panel space-y-5 p-6 md:p-8">
      <div>
        <p className="soft-label">Admin profile</p>
        <h1 className="section-title">Update your admin account</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <FormField label="Phone" name="phone" value={form.phone} onChange={handleChange} />
        <div className="md:col-span-2">
          <ImageUploadField
            label="Profile image"
            files={avatarFiles}
            setFiles={setAvatarFiles}
            existingUrls={existingAvatar}
            setExistingUrls={setExistingAvatar}
            helperText="Choose the admin profile image from your desktop."
          />
        </div>
        <div className="md:col-span-2">
          <FormField label="Address" name="address" value={form.address} onChange={handleChange} />
        </div>
        <div className="md:col-span-2">
          <FormField label="Bio" name="bio" value={form.bio} onChange={handleChange} as="textarea" />
        </div>
        <div className="md:col-span-2">
          <FormField
            label="New password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Leave empty to keep current password"
          />
        </div>
      </div>
      <button type="submit" className="btn-primary w-full md:w-fit" disabled={submitting}>
        {submitting ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
};

export default AdminProfilePage;
