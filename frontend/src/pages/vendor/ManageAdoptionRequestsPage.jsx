import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adoptionService } from "../../services/adoptionService";
import { DataTable } from "../../components/ui/DataTable";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";

const ManageAdoptionRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const response = await adoptionService.getVendor();
      setRequests(response.requests);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load adoption requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await adoptionService.updateStatus(id, { status });
      toast.success("Request updated successfully");
      loadRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update request");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading adoption requests..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="soft-label">Adoption requests</p>
        <h1 className="section-title">Review user interest in your pets</h1>
      </div>
      <DataTable
        columns={[
          {
            key: "pet",
            label: "Pet",
            render: (request) => request.pet?.name,
          },
          {
            key: "user",
            label: "User",
            render: (request) => request.user?.name,
          },
          {
            key: "message",
            label: "Message",
            render: (request) => <p className="max-w-sm text-sm text-muted">{request.message || "-"}</p>,
          },
          {
            key: "status",
            label: "Status",
            render: (request) => <StatusBadge value={request.status} />,
          },
        ]}
        data={requests}
        emptyTitle="No requests yet"
        emptyDescription="When users send adoption requests for your pets, they will appear here."
        actions={(request) => (
          <div className="flex flex-wrap gap-2">
            {["approved", "rejected", "adopted"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => updateStatus(request._id, status)}
                className="rounded-full border border-orange-100 px-3 py-1 text-xs font-semibold capitalize text-ink"
              >
                {status}
              </button>
            ))}
          </div>
        )}
      />
    </div>
  );
};

export default ManageAdoptionRequestsPage;
