import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdFavorite, MdHealthAndSafety, MdOutlineStoreMallDirectory, MdPets } from "react-icons/md";
import { petService } from "../../services/petService";
import { productService } from "../../services/productService";
import { siteContentService } from "../../services/siteContentService";
import { PetCard } from "../../components/PetCard";
import { ProductCard } from "../../components/ProductCard";
import { defaultImage } from "../../utils/image";

const testimonials = [
  {
    name: "Anisha Sharma",
    text: "The adoption process felt safe and clear. We found our rescue dog through a shelter we can trust.",
  },
  {
    name: "Rohan KC",
    text: "Being able to shop for pet essentials and talk directly with the vendor made everything simple.",
  },
  {
    name: "Happy Shelter",
    text: "PawPets gives our shelter a clean place to list pets, products, and answer new adopters quickly.",
  },
];

const HomePage = () => {
  const [featuredPets, setFeaturedPets] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [homeHeroImage, setHomeHeroImage] = useState(defaultImage);

  useEffect(() => {
    const loadData = async () => {
      const [petsResult, productsResult, contentResult] = await Promise.allSettled([
        petService.getPets({ limit: 3 }),
        productService.getProducts({ limit: 3 }),
        siteContentService.getHomeContent(),
      ]);

      setFeaturedPets(
        petsResult.status === "fulfilled" ? petsResult.value.pets || [] : []
      );
      setFeaturedProducts(
        productsResult.status === "fulfilled" ? productsResult.value.products || [] : []
      );
      setHomeHeroImage(
        contentResult.status === "fulfilled"
          ? contentResult.value.content?.homeHeroImage || defaultImage
          : defaultImage
      );
    };

    loadData();
  }, []);

  return (
    <div>
      <section className="overflow-hidden pb-12 pt-10">
        <div className="container-shell">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr,0.92fr]">
            <div className="space-y-7">
              <span className="soft-label">Trusted adoption and pet care marketplace</span>
              <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-tight text-ink md:text-6xl">
                Find a loving companion and shop from caring pet vendors.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted">
                PawPets connects adopters, shelters, and pet product vendors in one simple platform.
                Pets are listed for adoption only, while the store stays focused on trusted products.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/shelters" className="btn-primary">
                  Explore adoption
                </Link>
                <Link to="/store" className="btn-secondary">
                  Visit store
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Verified shelters", value: "Admin approved" },
                  { label: "Adoption only pets", value: "No pet sales" },
                  { label: "Secure checkout", value: "Khalti ready" },
                ].map((item) => (
                  <div key={item.label} className="card-panel p-4">
                    <p className="text-sm font-semibold text-muted">{item.label}</p>
                    <p className="mt-2 text-lg font-black text-ink">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-primary/15 via-accent/10 to-secondary/15 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-4 shadow-card">
                <img
                  src={homeHeroImage}
                  alt="PawPets preview"
                  className="h-[520px] w-full rounded-[1.5rem] object-cover"
                />
                <div className="absolute bottom-10 left-10 max-w-xs rounded-[1.5rem] bg-white/90 p-5 shadow-card backdrop-blur">
                  <p className="text-sm font-black uppercase tracking-[0.18em] text-secondary">PawPets</p>
                  <h2 className="mt-2 text-2xl font-black text-ink">Adopt with confidence</h2>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Meet approved shelters, ask questions, and send adoption requests in minutes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container-shell space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="soft-label">Featured pets</p>
              <h2 className="section-title">Adoption-ready companions</h2>
            </div>
            <Link to="/shelters" className="btn-secondary w-fit">
              See all pets
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featuredPets.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>
        </div>
      </section>

      <section className="page-section bg-white/70">
        <div className="container-shell space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="soft-label">Store picks</p>
              <h2 className="section-title">Trusted products for everyday care</h2>
            </div>
            <Link to="/store" className="btn-secondary w-fit">
              Shop products
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container-shell">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: MdPets,
                title: "Browse approved shelters",
                text: "Find pets listed by shelters and vendors that have already passed admin approval.",
              },
              {
                icon: MdFavorite,
                title: "Send requests and message directly",
                text: "Read pet details, ask questions, and submit an adoption request from the same page.",
              },
              {
                icon: MdOutlineStoreMallDirectory,
                title: "Shop products separately",
                text: "The store is only for products, keeping pet adoption and product checkout cleanly separated.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-panel p-6">
                  <div className="w-fit rounded-2xl bg-primary/10 p-3 text-primary">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-5 text-xl font-black text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section bg-white/70">
        <div className="container-shell">
          <div className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
            <div className="card-panel p-8">
              <p className="soft-label">Why choose us</p>
              <h2 className="mt-3 text-4xl font-black text-ink">Simple, warm, and practical.</h2>
              <div className="mt-6 space-y-4">
                {[
                  "Role-based dashboards for users, vendors, and admins",
                  "Clear shelter approval flow before vendor login",
                  "Protected routes, messages, order tracking, and dashboard analytics",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-3">
                    <MdHealthAndSafety className="mt-1 text-primary" size={20} />
                    <p className="text-sm leading-6 text-muted">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <div key={item.name} className="card-panel p-6">
                  <p className="text-sm leading-7 text-muted">"{item.text}"</p>
                  <p className="mt-6 font-black text-ink">{item.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
