import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { petService } from "../../services/petService";
import { adoptionService } from "../../services/adoptionService";
import { conversationService } from "../../services/conversationService";
import { useAuth } from "../../context/AuthContext";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { FormField } from "../../components/ui/FormField";
import { getImageSrc } from "../../utils/image";

const PetDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adoptionForm, setAdoptionForm] = useState({
    message: "",
    contactPhone: user?.phone || "",
    address: user?.address || "",
  });
  const [chatMessage, setChatMessage] = useState("");

  useEffect(() => {
    const loadPet = async () => {
      try {
        setLoading(true);
        const response = await petService.getPet(id);
        setPet(response.pet);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load pet details");
      } finally {
        setLoading(false);
      }
    };

    loadPet();
  }, [id]);

  const handleAdoptionChange = (event) => {
    setAdoptionForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleAdoptionSubmit = async (event) => {
    event.preventDefault();

    try {
      await adoptionService.create({ petId: pet._id, ...adoptionForm });
      toast.success("Adoption request sent successfully");
      navigate("/adoption-requests");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send adoption request");
    }
  };

  const handleMessageSubmit = async (event) => {
    event.preventDefault();

    try {
      await conversationService.create({
        participantId: pet.vendor?._id,
        petId: pet._id,
        message: chatMessage,
      });
      toast.success("Conversation started successfully");
      setChatMessage("");
      navigate("/messages");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to start conversation");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading pet details..." />;
  }

  if (!pet) {
    return null;
  }

  return (
    <div className="page-section">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[1.05fr,0.95fr]">
          <div className="space-y-6">
            <div className="card-panel overflow-hidden">
              <img
                src={getImageSrc(pet.images?.[0])}
                alt={pet.name}
                className="h-[420px] w-full object-cover"
              />
            </div>
            <div className="card-panel p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-black text-ink">{pet.name}</h1>
                  <p className="mt-2 text-sm text-muted">
                    {pet.breed || pet.type} - {pet.gender} - {pet.age || "Age not listed"}
                  </p>
                </div>
                <StatusBadge value={pet.status} />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ["Type", pet.type],
                  ["Size", pet.size || "-"],
                  ["Color", pet.color || "-"],
                  ["Health", pet.healthStatus || "-"],
                  ["Vaccination", pet.vaccinationStatus || "-"],
                  ["Location", pet.location || "-"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-orange-50 p-4">
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-secondary">{label}</p>
                    <p className="mt-2 text-sm font-semibold text-ink">{value}</p>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-sm leading-7 text-muted">{pet.description}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card-panel p-6">
              <p className="soft-label">Shelter / vendor</p>
              <h2 className="mt-2 text-2xl font-black text-ink">
                {pet.vendor?.organizationName || pet.vendor?.name}
              </h2>
              <p className="mt-3 text-sm text-muted">{pet.vendor?.email}</p>
              <p className="mt-1 text-sm text-muted">{pet.vendor?.phone}</p>
            </div>

            {isAuthenticated && user?.role === "user" ? (
              <>
                <form onSubmit={handleAdoptionSubmit} className="card-panel space-y-5 p-6">
                  <div>
                    <p className="soft-label">Adoption request</p>
                    <h3 className="mt-2 text-2xl font-black text-ink">Show your interest</h3>
                  </div>
                  <FormField
                    label="Why are you interested?"
                    name="message"
                    value={adoptionForm.message}
                    onChange={handleAdoptionChange}
                    placeholder="Share a short message"
                    as="textarea"
                    required
                  />
                  <FormField
                    label="Phone"
                    name="contactPhone"
                    value={adoptionForm.contactPhone}
                    onChange={handleAdoptionChange}
                    placeholder="Contact phone"
                    required
                  />
                  <FormField
                    label="Address"
                    name="address"
                    value={adoptionForm.address}
                    onChange={handleAdoptionChange}
                    placeholder="Your address"
                    required
                  />
                  <button type="submit" className="btn-primary w-full">
                    Send adoption request
                  </button>
                </form>

                <form onSubmit={handleMessageSubmit} className="card-panel space-y-5 p-6">
                  <div>
                    <p className="soft-label">Message shelter</p>
                    <h3 className="mt-2 text-2xl font-black text-ink">Ask before you adopt</h3>
                  </div>
                  <FormField
                    label="Message"
                    name="chatMessage"
                    value={chatMessage}
                    onChange={(event) => setChatMessage(event.target.value)}
                    placeholder="Write your message"
                    as="textarea"
                    required
                  />
                  <button type="submit" className="btn-secondary w-full">
                    Start conversation
                  </button>
                </form>
              </>
            ) : (
              <div className="card-panel space-y-4 p-6">
                <h3 className="text-2xl font-black text-ink">Want to adopt this pet?</h3>
                <p className="text-sm leading-6 text-muted">
                  Login as a user to send adoption requests and message the shelter.
                </p>
                <Link to="/login" className="btn-primary w-full">
                  Login as user
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetDetailsPage;
