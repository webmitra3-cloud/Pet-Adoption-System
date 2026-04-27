import { Link } from "react-router-dom";
import { MdLocationOn, MdPets } from "react-icons/md";
import { StatusBadge } from "./ui/StatusBadge";
import { getImageSrc } from "../utils/image";

export const PetCard = ({ pet }) => (
  <article className="card-panel overflow-hidden">
    <img
      src={getImageSrc(pet.images?.[0])}
      alt={pet.name}
      className="h-56 w-full object-cover"
    />
    <div className="space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-ink">{pet.name}</h3>
          <p className="mt-1 text-sm text-muted">
            {pet.breed || pet.type} - {pet.age || "Age not listed"}
          </p>
        </div>
        <StatusBadge value={pet.status} />
      </div>
      <div className="flex flex-wrap gap-3 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <MdPets className="text-primary" /> {pet.type}
        </span>
        <span className="inline-flex items-center gap-2">
          <MdLocationOn className="text-primary" /> {pet.location || "Location not listed"}
        </span>
        {typeof pet.distanceKm === "number" ? (
          <span className="inline-flex items-center gap-2">
            <MdLocationOn className="text-primary" /> {pet.distanceKm.toFixed(1)} km away
          </span>
        ) : null}
      </div>
      <p className="line-clamp-3 text-sm leading-6 text-muted">{pet.description}</p>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-secondary">
          {pet.vendor?.organizationName || pet.vendor?.name}
        </p>
        <Link to={`/pets/${pet._id}`} className="btn-secondary !px-4 !py-2">
          View details
        </Link>
      </div>
    </div>
  </article>
);
