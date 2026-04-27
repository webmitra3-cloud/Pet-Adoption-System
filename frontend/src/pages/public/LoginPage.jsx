import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../context/AuthContext";
import { getRoleHome } from "../../utils/helpers";
import { defaultImage } from "../../utils/image";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const response = await login(form);
      toast.success("Login successful");
      navigate(location.state?.from || getRoleHome(response.user.role), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-section">
      <div className="container-shell">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-card lg:grid-cols-[0.95fr,1.05fr]">
          <div className="relative hidden p-10 lg:block">
            <img
              src={defaultImage}
              alt="Login visual"
              className="h-full w-full rounded-[1.5rem] object-cover"
            />
            <div className="absolute inset-x-16 bottom-16 rounded-[1.5rem] bg-white/90 p-6 backdrop-blur">
              <p className="soft-label">Welcome back</p>
              <h2 className="mt-2 text-3xl font-black text-ink">Continue your PawPets journey.</h2>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <p className="soft-label">Login</p>
            <h1 className="mt-3 text-4xl font-black text-ink">Sign in to your account</h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              Users go to the home page, vendors to the vendor dashboard, and admins to the admin panel.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <FormField
                label="Email address"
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
                placeholder="Enter your password"
                required
              />
              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? "Signing in..." : "Login"}
              </button>
            </form>

            <p className="mt-6 text-sm text-muted">
              Need an account?{" "}
              <Link to="/signup" className="font-semibold text-primary">
                Create one here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
