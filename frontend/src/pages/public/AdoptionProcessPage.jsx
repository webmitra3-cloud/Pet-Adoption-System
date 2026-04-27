const steps = [
  {
    title: "Browse approved listings",
    text: "Explore pets from approved shelters and vendors. Every listing includes health, location, and shelter details.",
  },
  {
    title: "Ask questions first",
    text: "Use the built-in message system to talk with the shelter before making a request.",
  },
  {
    title: "Submit your adoption request",
    text: "Share your message, contact details, and address so the shelter can review your interest.",
  },
  {
    title: "Complete the shelter follow-up",
    text: "The vendor or shelter can approve, reject, or update the request based on their adoption process.",
  },
];

const AdoptionProcessPage = () => (
  <div className="page-section">
    <div className="container-shell">
      <div className="mx-auto max-w-3xl text-center">
        <p className="soft-label">Adoption process</p>
        <h1 className="section-title">A clear path from interest to adoption</h1>
        <p className="mt-4 muted-copy">
          PawPets keeps the adoption process simple, transparent, and respectful of each shelter’s
          review steps.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
        {steps.map((step, index) => (
          <div key={step.title} className="card-panel p-7">
            <div className="mb-4 inline-flex rounded-full bg-primary/10 px-4 py-2 text-sm font-black text-primary">
              Step {index + 1}
            </div>
            <h3 className="text-2xl font-black text-ink">{step.title}</h3>
            <p className="mt-4 text-sm leading-7 text-muted">{step.text}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AdoptionProcessPage;
