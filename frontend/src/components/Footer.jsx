import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="border-t border-orange-100 bg-white/70">
    <div className="container-shell grid gap-10 py-12 md:grid-cols-3">
      <div className="space-y-4">
        <h3 className="text-2xl font-black text-ink">PawPets</h3>
        <p className="text-sm leading-6 text-muted">
          A clean multi-vendor platform for pet adoption and trusted pet care shopping.
        </p>
      </div>
      <div>
        <h4 className="mb-4 text-sm font-black uppercase tracking-[0.22em] text-secondary">
          Explore
        </h4>
        <div className="flex flex-col gap-3 text-sm font-semibold text-ink">
          <Link to="/shelters">Adoption listings</Link>
          <Link to="/store">Pet store</Link>
          <Link to="/adoption-process">Adoption process</Link>
        </div>
      </div>
      <div>
        <h4 className="mb-4 text-sm font-black uppercase tracking-[0.22em] text-secondary">
          Contact
        </h4>
        <div className="space-y-3 text-sm text-muted">
          <p>Kathmandu, Nepal</p>
          <p>support@pawpets.com</p>
          <p>Every day, 9:00 AM to 6:00 PM</p>
        </div>
      </div>
    </div>
  </footer>
);
