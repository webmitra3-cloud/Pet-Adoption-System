import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import { GuestRoute, ProtectedRoute } from "./components/ui/ProtectedRoute";
import HomePage from "./pages/public/HomePage";
import SheltersPage from "./pages/public/SheltersPage";
import StorePage from "./pages/public/StorePage";
import AdoptionProcessPage from "./pages/public/AdoptionProcessPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";
import LoginPage from "./pages/public/LoginPage";
import SignupPage from "./pages/public/SignupPage";
import PetDetailsPage from "./pages/public/PetDetailsPage";
import ProductDetailsPage from "./pages/public/ProductDetailsPage";
import UserProfilePage from "./pages/user/UserProfilePage";
import MyAdoptionRequestsPage from "./pages/user/MyAdoptionRequestsPage";
import MyMessagesPage from "./pages/user/MyMessagesPage";
import CartPage from "./pages/user/CartPage";
import CheckoutPage from "./pages/user/CheckoutPage";
import MyOrdersPage from "./pages/user/MyOrdersPage";
import OrderTrackingPage from "./pages/user/OrderTrackingPage";
import UserSettingsPage from "./pages/user/UserSettingsPage";
import VendorDashboardPage from "./pages/vendor/VendorDashboardPage";
import VendorProfilePage from "./pages/vendor/VendorProfilePage";
import ManagePetsPage from "./pages/vendor/ManagePetsPage";
import PetFormPage from "./pages/vendor/PetFormPage";
import ManageProductsPage from "./pages/vendor/ManageProductsPage";
import ProductFormPage from "./pages/vendor/ProductFormPage";
import ManageAdoptionRequestsPage from "./pages/vendor/ManageAdoptionRequestsPage";
import ManageOrdersPage from "./pages/vendor/ManageOrdersPage";
import VendorMessagesPage from "./pages/vendor/VendorMessagesPage";
import VendorAnalyticsPage from "./pages/vendor/VendorAnalyticsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import ManageUsersPage from "./pages/admin/ManageUsersPage";
import ManageVendorsPage from "./pages/admin/ManageVendorsPage";
import AdminManagePetsPage from "./pages/admin/ManagePetsPage";
import AdminManageProductsPage from "./pages/admin/ManageProductsPage";
import AdminManageAdoptionRequestsPage from "./pages/admin/ManageAdoptionRequestsPage";
import AdminManageOrdersPage from "./pages/admin/ManageOrdersPage";
import ManageMessagesPage from "./pages/admin/ManageMessagesPage";
import ReportsPage from "./pages/admin/ReportsPage";
import AdminProfilePage from "./pages/admin/AdminProfilePage";
import HomeBannerPage from "./pages/admin/HomeBannerPage";
import PaymentReturnPage from "./pages/PaymentReturnPage";
import NotFoundPage from "./pages/NotFoundPage";

const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/shelters" element={<SheltersPage />} />
      <Route path="/store" element={<StorePage />} />
      <Route path="/adoption-process" element={<AdoptionProcessPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestRoute>
            <SignupPage />
          </GuestRoute>
        }
      />
      <Route path="/pets/:id" element={<PetDetailsPage />} />
      <Route path="/products/:id" element={<ProductDetailsPage />} />
      <Route path="/payment/khalti-return" element={<PaymentReturnPage />} />

      <Route element={<ProtectedRoute roles={["user"]} />}>
        <Route path="/profile" element={<UserProfilePage />} />
        <Route path="/adoption-requests" element={<MyAdoptionRequestsPage />} />
        <Route path="/messages" element={<MyMessagesPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/orders/tracking" element={<OrderTrackingPage />} />
        <Route path="/settings" element={<UserSettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Route>

    <Route element={<ProtectedRoute roles={["vendor"]} />}>
      <Route path="/vendor" element={<DashboardLayout />}>
        <Route index element={<VendorDashboardPage />} />
        <Route path="profile" element={<VendorProfilePage />} />
        <Route path="pets" element={<ManagePetsPage />} />
        <Route path="pets/new" element={<PetFormPage />} />
        <Route path="pets/:id/edit" element={<PetFormPage />} />
        <Route path="products" element={<ManageProductsPage />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id/edit" element={<ProductFormPage />} />
        <Route path="adoption-requests" element={<ManageAdoptionRequestsPage />} />
        <Route path="orders" element={<ManageOrdersPage />} />
        <Route path="messages" element={<VendorMessagesPage />} />
        <Route path="analytics" element={<VendorAnalyticsPage />} />
      </Route>
    </Route>

    <Route element={<ProtectedRoute roles={["admin"]} />}>
      <Route path="/admin" element={<DashboardLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="home-banner" element={<HomeBannerPage />} />
        <Route path="users" element={<ManageUsersPage />} />
        <Route path="vendors" element={<ManageVendorsPage />} />
        <Route path="pets" element={<AdminManagePetsPage />} />
        <Route path="products" element={<AdminManageProductsPage />} />
        <Route path="adoption-requests" element={<AdminManageAdoptionRequestsPage />} />
        <Route path="orders" element={<AdminManageOrdersPage />} />
        <Route path="messages" element={<ManageMessagesPage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
    </Route>
  </Routes>
);

export default App;
