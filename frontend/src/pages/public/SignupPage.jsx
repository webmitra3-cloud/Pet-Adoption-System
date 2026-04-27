import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../context/AuthContext";
import { getRoleHome } from "../../utils/helpers";

const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    role: "user",
    organizationName: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const response = await signup(form);

      if (response.pendingApproval) {
        toast.success("Vendor registration submitted. Wait for admin approval before logging in.");
        navigate("/login");
        return;
      }

      toast.success("Signup successful");
      navigate(getRoleHome(response.user.role), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-section">
      <div className="container-shell">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-orange-100 bg-white p-8 shadow-card md:p-10">
          <div className="max-w-2xl">
            <p className="soft-label">Signup</p>
            <h1 className="mt-3 text-4xl font-black text-ink">Create your PawPets account</h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              Select user or vendor during signup. Admin accounts are not created from this page.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-5 md:grid-cols-2">
            <FormField
              label="Full name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Choose a password"
              required
            />
            <FormField
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
            />
            <FormField
              label="Address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Your address"
            />
            <FormField
              label="Role"
              name="role"
              value={form.role}
              onChange={handleChange}
              as="select"
              options={[
                { label: "User", value: "user" },
                { label: "Vendor / Shelter", value: "vendor" },
              ]}
            />
            {form.role === "vendor" ? (
              <div className="md:col-span-2">
                <FormField
                  label="Organization or shelter name"
                  name="organizationName"
                  value={form.organizationName}
                  onChange={handleChange}
                  placeholder="Enter your shelter or vendor name"
                  required
                />
              </div>
            ) : null}
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </div>
          </form>

          <p className="mt-6 text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
