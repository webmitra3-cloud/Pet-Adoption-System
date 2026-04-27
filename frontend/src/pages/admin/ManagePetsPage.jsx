import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { petService } from "../../services/petService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";

const ManagePetsPage = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPets = async () => {
    try {
      setLoading(true);
      const response = await petService.getPets({ limit: 50 });
      setPets(response.pets);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load pets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, []);

  const handleDelete = async (id) => {
    try {
      await petService.remove(id);
      toast.success("Pet deleted successfully");
      loadPets();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete pet");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading pets..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Pets</p>
        <h1 className="section-title">Manage all adoption listings</h1>
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "type", label: "Type" },
          {
            key: "vendor",
            label: "Vendor",
            render: (pet) => pet.vendor?.organizationName || pet.vendor?.name,
          },
          {
            key: "status",
            label: "Status",
            render: (pet) => <StatusBadge value={pet.status} />,
          },
        ]}
        data={pets}
        emptyTitle="No pets found"
        emptyDescription="Pet listings will appear here."
        actions={(pet) => (
          <button
            type="button"
            onClick={() => handleDelete(pet._id)}
            className="text-sm font-semibold text-rose-600"
          >
            Delete
          </button>
        )}
      />
    </div>
  );
};

export default ManagePetsPage;
