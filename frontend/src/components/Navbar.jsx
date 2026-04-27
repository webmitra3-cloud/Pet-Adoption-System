import { Link, NavLink } from "react-router-dom";
import { MdShoppingBag } from "react-icons/md";
import { useAuth } from "../context/AuthContext";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/shelters", label: "Shelters" },
  { to: "/store", label: "Store" },
  { to: "/adoption-process", label: "Adoption Process" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const linkClass = ({ isActive }) =>
  `text-sm font-semibold transition ${isActive ? "text-primary" : "text-ink hover:text-primary"}`;

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const canAccessCart = !isAuthenticated || user?.role === "user";

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/85 backdrop-blur">
      <div className="container-shell flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 px-3 py-2 font-black text-primary">PP</div>
            <div>
              <p className="text-xl font-black tracking-tight text-ink">PawPets</p>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-secondary">
                Adoption and store
              </p>
            </div>
          </Link>
          {canAccessCart ? (
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 rounded-full border border-orange-100 px-4 py-2 text-sm font-semibold text-ink lg:hidden"
            >
              <MdShoppingBag />
              Cart
            </Link>
          ) : null}
        </div>

        <nav className="flex flex-wrap items-center gap-5">
          {publicLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          {canAccessCart ? (
            <Link
              to="/cart"
              className="hidden items-center gap-2 rounded-full border border-orange-100 px-4 py-2 text-sm font-semibold text-ink lg:inline-flex"
            >
              <MdShoppingBag />
              Cart
            </Link>
          ) : null}

          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn-secondary !px-4 !py-2">
                Login
              </Link>
              <Link to="/signup" className="btn-primary !px-4 !py-2">
                Signup
              </Link>
            </>
          ) : (
            <>
              {user.role === "user" ? (
                <>
                  <Link to="/profile" className="btn-secondary !px-4 !py-2">
                    Profile
                  </Link>
                  <Link to="/orders" className="btn-secondary !px-4 !py-2">
                    My Orders
                  </Link>
                </>
              ) : null}

              {user.role === "vendor" ? (
                <Link to="/vendor" className="btn-secondary !px-4 !py-2">
                  Vendor Dashboard
                </Link>
              ) : null}

              {user.role === "admin" ? (
                <Link to="/admin" className="btn-secondary !px-4 !py-2">
                  Admin Dashboard
                </Link>
              ) : null}

              <button type="button" onClick={logout} className="btn-primary !px-4 !py-2">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
