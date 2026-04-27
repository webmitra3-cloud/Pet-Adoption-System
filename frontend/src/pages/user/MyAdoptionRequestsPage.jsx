import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adoptionService } from "../../services/adoptionService";
import { EmptyState } from "../../components/ui/EmptyState";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatDate } from "../../utils/helpers";

const MyAdoptionRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        const response = await adoptionService.getMine();
        setRequests(response.requests);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load adoption requests");
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  return (
    <div className="page-section">
      <div className="container-shell space-y-8">
        <div>
          <p className="soft-label">My adoption requests</p>
          <h1 className="section-title">Track every adoption request in one place</h1>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading requests..." />
        ) : requests.length ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {requests.map((request) => (
              <div key={request._id} className="card-panel p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-black text-ink">{request.pet?.name}</h3>
                    <p className="mt-1 text-sm text-muted">
                      {request.vendor?.organizationName || request.vendor?.name}
                    </p>
                  </div>
                  <StatusBadge value={request.status} />
                </div>
                <p className="mt-4 text-sm leading-7 text-muted">{request.message || "No message added."}</p>
                <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
                  <span>Requested on {formatDate(request.createdAt)}</span>
                  <span>{request.contactPhone}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No adoption requests yet"
            description="Send an adoption request from a pet details page to track it here."
          />
        )}
      </div>
    </div>
  );
};

export default MyAdoptionRequestsPage;
