import { useState } from "react";
import toast from "react-hot-toast";
import { FormField } from "../../components/ui/FormField";
import { ImageUploadField } from "../../components/ui/ImageUploadField";
import { useAuth } from "../../context/AuthContext";

const UserSettingsPage = () => {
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

      toast.success("Profile updated successfully");
      setForm((current) => ({ ...current, avatar, password: "" }));
      setExistingAvatar(avatar ? [avatar] : []);
      setAvatarFiles([]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-section">
      <div className="container-shell">
        <form onSubmit={handleSubmit} className="card-panel space-y-5 p-6 md:p-8">
          <div>
            <p className="soft-label">Settings</p>
            <h1 className="section-title">Update your profile</h1>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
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
              <ImageUploadField
                label="Profile image"
                files={avatarFiles}
                setFiles={setAvatarFiles}
                existingUrls={existingAvatar}
                setExistingUrls={setExistingAvatar}
                helperText="Choose your profile image from your desktop."
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Address"
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Tell a little about yourself"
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
                placeholder="Leave empty to keep current password"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full md:w-fit" disabled={submitting}>
            {submitting ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserSettingsPage;
