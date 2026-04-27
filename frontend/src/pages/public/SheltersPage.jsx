import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { petService } from "../../services/petService";
import { PetCard } from "../../components/PetCard";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { EmptyState } from "../../components/ui/EmptyState";

const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported in this browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000,
    });
  });

const buildPetParams = (filters) => {
  const params = {};

  if (filters.search) params.search = filters.search;
  if (filters.type) params.type = filters.type;

  if (filters.nearMe && filters.latitude !== "" && filters.longitude !== "") {
    params.nearMe = true;
    params.latitude = filters.latitude;
    params.longitude = filters.longitude;
    params.limit = 5;
    return params;
  }

  if (filters.location) params.location = filters.location;
  return params;
};

const SheltersPage = () => {
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    location: "",
    nearMe: false,
    latitude: "",
    longitude: "",
  });
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nearMeLoading, setNearMeLoading] = useState(false);

  const loadPets = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const response = await petService.getPets(buildPetParams(nextFilters));
      setPets(response.pets);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load shelters");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name === "location"
        ? {
            nearMe: false,
            latitude: "",
            longitude: "",
          }
        : {}),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    loadPets();
  };

  const handleNearMe = async () => {
    try {
      setNearMeLoading(true);
      const position = await getCurrentPosition();
      const nextFilters = {
        ...filters,
        location: "",
        nearMe: true,
        latitude: String(position.coords.latitude),
        longitude: String(position.coords.longitude),
      };

      setFilters(nextFilters);
      await loadPets(nextFilters);
    } catch (error) {
      toast.error(error.message || "Unable to access your current location");
    } finally {
      setNearMeLoading(false);
    }
  };

  const clearNearMe = async () => {
    const nextFilters = {
      ...filters,
      nearMe: false,
      latitude: "",
      longitude: "",
    };

    setFilters(nextFilters);
    await loadPets(nextFilters);
  };

  return (
    <div className="page-section">
      <div className="container-shell space-y-8">
        <div className="max-w-3xl">
          <p className="soft-label">Adoption listings</p>
          <h1 className="section-title">Meet pets waiting for a home</h1>
          <p className="mt-3 muted-copy">
            Browse pets from approved shelters and vendors. Every pet on this page is listed for
            adoption only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-panel grid gap-4 p-5 md:grid-cols-5">
          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            className="input-field"
            placeholder="Search by name or breed"
          />
          <select name="type" value={filters.type} onChange={handleChange} className="input-field">
            <option value="">All pet types</option>
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
            <option value="rabbit">Rabbit</option>
            <option value="bird">Bird</option>
          </select>
          <input
            name="location"
            value={filters.location}
            onChange={handleChange}
            className="input-field"
            disabled={filters.nearMe}
            placeholder={filters.nearMe ? "Using your current location" : "Location"}
          />
          <button type="submit" className="btn-primary">
            Apply filters
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleNearMe}
            disabled={nearMeLoading}
          >
            {nearMeLoading ? "Finding..." : filters.nearMe ? "Refresh near me" : "Near me"}
          </button>
        </form>

        {filters.nearMe ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-orange-100 bg-white/80 px-5 py-4 shadow-card">
            <p className="text-sm font-semibold text-ink">
              Showing the 5 nearest shelters based on your current location.
            </p>
            <button type="button" className="btn-secondary !px-4 !py-2" onClick={clearNearMe}>
              Clear near me
            </button>
          </div>
        ) : null}

        {loading ? (
          <LoadingSpinner label={filters.nearMe ? "Finding nearby shelters..." : "Loading pets..."} />
        ) : pets.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {pets.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No pets found"
            description={
              filters.nearMe
                ? "No nearby shelters could be matched from the available location data."
                : "Try adjusting your search or check back soon for new adoption listings."
            }
          />
        )}
      </div>
    </div>
  );
};

export default SheltersPage;
