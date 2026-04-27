import { useState } from "react";
import toast from "react-hot-toast";
import { FormField } from "../../components/ui/FormField";

const ContactPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    toast.success("Message captured. You can connect a real contact API later if needed.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="page-section">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[0.85fr,1.15fr]">
          <div className="space-y-5">
            <p className="soft-label">Contact</p>
            <h1 className="section-title">We’re here to help your pet journey.</h1>
            <p className="muted-copy">
              Reach out for platform support, vendor onboarding questions, or adoption help.
            </p>
            <div className="card-panel p-6">
              <div className="space-y-3 text-sm text-muted">
                <p>Email: support@pawpets.com</p>
                <p>Phone: +977-9800000000</p>
                <p>Address: Kathmandu, Nepal</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card-panel space-y-5 p-7">
            <FormField
              label="Your name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
            <FormField
              label="Email address"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              type="email"
              required
            />
            <FormField
              label="Message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Tell us how we can help"
              as="textarea"
              required
            />
            <button type="submit" className="btn-primary">
              Send message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
