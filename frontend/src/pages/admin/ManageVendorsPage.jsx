import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminService } from "../../services/adminService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";

const ManageVendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const response = await adminService.getVendors();
      setVendors(response.vendors);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load vendors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleApproval = async (id, isApproved) => {
    try {
      await adminService.updateVendorApproval(id, { isApproved });
      toast.success(`Vendor ${isApproved ? "approved" : "rejected"} successfully`);
      loadVendors();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update vendor approval");
    }
  };

  const handleBlock = async (id, isBlocked) => {
    try {
      await adminService.updateUserStatus(id, { isBlocked });
      toast.success("Vendor status updated");
      loadVendors();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update vendor status");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading vendors..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Vendors</p>
        <h1 className="section-title">Approve or manage vendor accounts</h1>
      </div>
      <DataTable
        columns={[
          {
            key: "organizationName",
            label: "Organization",
            render: (vendor) => vendor.organizationName || vendor.name,
          },
          { key: "email", label: "Email" },
          {
            key: "approval",
            label: "Approval",
            render: (vendor) => <StatusBadge value={vendor.isApproved ? "approved" : "pending"} />,
          },
          {
            key: "status",
            label: "Status",
            render: (vendor) => <StatusBadge value={vendor.isBlocked ? "cancelled" : "active"} />,
          },
        ]}
        data={vendors}
        emptyTitle="No vendors found"
        emptyDescription="Vendor registrations will appear here for review."
        actions={(vendor) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleApproval(vendor._id, true)}
              className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold text-ink"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => handleApproval(vendor._id, false)}
              className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold text-ink"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => handleBlock(vendor._id, !vendor.isBlocked)}
              className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold text-ink"
            >
              {vendor.isBlocked ? "Unblock" : "Block"}
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default ManageVendorsPage;
