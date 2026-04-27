import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminService } from "../../services/adminService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers();
      setUsers(response.users.filter((user) => user.role !== "vendor"));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleUpdate = async (id, role) => {
    try {
      await adminService.updateRole(id, { role });
      toast.success("User role updated");
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update role");
    }
  };

  const handleBlock = async (id, isBlocked) => {
    try {
      await adminService.updateUserStatus(id, { isBlocked });
      toast.success("User status updated");
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update user status");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading users..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Users</p>
        <h1 className="section-title">Manage regular accounts and admins</h1>
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          {
            key: "role",
            label: "Role",
            render: (user) => <StatusBadge value={user.role} />,
          },
          {
            key: "isBlocked",
            label: "Status",
            render: (user) => <StatusBadge value={user.isBlocked ? "cancelled" : "active"} />,
          },
        ]}
        data={users}
        emptyTitle="No users found"
        emptyDescription="Registered users will appear here."
        actions={(user) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleRoleUpdate(user._id, user.role === "admin" ? "user" : "admin")}
              className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold text-ink"
            >
              {user.role === "admin" ? "Make user" : "Make admin"}
            </button>
            <button
              type="button"
              onClick={() => handleBlock(user._id, !user.isBlocked)}
              className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold text-ink"
            >
              {user.isBlocked ? "Unblock" : "Block"}
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default ManageUsersPage;
