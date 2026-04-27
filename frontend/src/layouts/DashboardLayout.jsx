import { NavLink, Outlet } from "react-router-dom";
import {
  MdAnalytics,
  MdChecklist,
  MdDashboard,
  MdImage,
  MdInventory2,
  MdMessage,
  MdPeople,
  MdPets,
  MdShoppingCart,
  MdStore,
  MdVerifiedUser,
} from "react-icons/md";
import { useAuth } from "../context/AuthContext";

const vendorLinks = [
  { to: "/vendor", label: "Overview", icon: MdDashboard },
  { to: "/vendor/profile", label: "Profile", icon: MdVerifiedUser },
  { to: "/vendor/pets", label: "Manage Pets", icon: MdPets },
  { to: "/vendor/products", label: "Manage Products", icon: MdInventory2 },
  { to: "/vendor/adoption-requests", label: "Adoption Requests", icon: MdChecklist },
  { to: "/vendor/orders", label: "Orders", icon: MdShoppingCart },
  { to: "/vendor/messages", label: "Messages", icon: MdMessage },
  { to: "/vendor/analytics", label: "Analytics", icon: MdAnalytics },
];

const adminLinks = [
  { to: "/admin", label: "Overview", icon: MdDashboard },
  { to: "/admin/profile", label: "Profile", icon: MdVerifiedUser },
  { to: "/admin/home-banner", label: "Home Banner", icon: MdImage },
  { to: "/admin/users", label: "Users", icon: MdPeople },
  { to: "/admin/vendors", label: "Vendors", icon: MdStore },
  { to: "/admin/pets", label: "Pets", icon: MdPets },
  { to: "/admin/products", label: "Products", icon: MdInventory2 },
  { to: "/admin/adoption-requests", label: "Requests", icon: MdChecklist },
  { to: "/admin/orders", label: "Orders", icon: MdShoppingCart },
  { to: "/admin/messages", label: "Messages", icon: MdMessage },
  { to: "/admin/reports", label: "Reports", icon: MdAnalytics },
];

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const links = user?.role === "admin" ? adminLinks : vendorLinks;

  return (
    <div className="min-h-screen bg-[#fff9f4]">
      <div className="grid min-h-screen lg:grid-cols-[280px,1fr]">
        <aside className="border-r border-orange-100 bg-white p-6">
          <div className="mb-8">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-secondary">PawPets</p>
            <h2 className="mt-3 text-3xl font-black text-ink">
              {user?.role === "admin" ? "Admin Panel" : "Vendor Hub"}
            </h2>
            <p className="mt-3 text-sm text-muted">
              {user?.organizationName || user?.name}
            </p>
          </div>

          <nav className="space-y-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/vendor" || link.to === "/admin"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-primary text-white shadow-card"
                        : "text-ink hover:bg-orange-50"
                    }`
                  }
                >
                  <Icon size={20} />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          <button type="button" onClick={logout} className="btn-secondary mt-8 w-full">
            Logout
          </button>
        </aside>

        <main className="p-5 md:p-8">
          <div className="container-shell max-w-none px-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
