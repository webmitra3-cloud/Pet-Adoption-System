import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
      const response = await petService.getMine();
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

  const handleDelete = async (petId) => {
    try {
      await petService.remove(petId);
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
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="soft-label">Pets</p>
          <h1 className="section-title">Manage adoption listings</h1>
        </div>
        <Link to="/vendor/pets/new" className="btn-primary w-fit">
          Add pet
        </Link>
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "type", label: "Type" },
          { key: "breed", label: "Breed" },
          { key: "location", label: "Location" },
          {
            key: "status",
            label: "Status",
            render: (pet) => <StatusBadge value={pet.status} />,
          },
        ]}
        data={pets}
        emptyTitle="No pets listed yet"
        emptyDescription="Create your first pet adoption listing to see it here."
        actions={(pet) => (
          <div className="flex gap-4">
            <Link to={`/vendor/pets/${pet._id}/edit`} className="text-sm font-semibold text-primary">
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(pet._id)}
              className="text-sm font-semibold text-rose-600"
            >
              Delete
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default ManagePetsPage;
