import { defaultImage } from "../../utils/image";

const AboutPage = () => (
  <div className="page-section">
    <div className="container-shell">
      <div className="grid gap-8 lg:grid-cols-[0.95fr,1.05fr]">
        <div className="card-panel overflow-hidden">
          <img
            src={defaultImage}
            alt="PawPets"
            className="h-full min-h-[420px] w-full object-cover"
          />
        </div>
        <div className="space-y-6">
          <p className="soft-label">About PawPets</p>
          <h1 className="section-title">Built for kind adoption journeys and practical pet care.</h1>
          <p className="muted-copy">
            PawPets is a multi-vendor platform where pets are listed strictly for adoption while pet
            products are sold through the store. This keeps the experience honest, clean, and easier
            to trust for adopters and shelters alike.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              "Admin approval before vendor login",
              "Role-based dashboards for each user type",
              "Messaging for pet interest and store communication",
              "Orders, tracking, and dashboard analytics",
            ].map((item) => (
              <div key={item} className="card-panel p-5">
                <p className="text-sm font-semibold text-ink">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default AboutPage;
