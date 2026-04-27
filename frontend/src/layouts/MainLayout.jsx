import { Navigate, Outlet } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/helpers";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

const MainLayout = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Loading..." />;
  }

  if (isAuthenticated && ["vendor", "admin"].includes(user?.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="min-h-[70vh]">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
