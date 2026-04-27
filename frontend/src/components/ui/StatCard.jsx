export const StatCard = ({ icon: Icon, label, value, hint }) => (
  <div className="card-panel p-5">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-muted">{label}</p>
        <h3 className="mt-3 text-3xl font-extrabold text-ink">{value}</h3>
        {hint ? <p className="mt-2 text-sm text-secondary">{hint}</p> : null}
      </div>
      {Icon ? (
        <div className="rounded-2xl bg-primary/10 p-3 text-primary">
          <Icon size={22} />
        </div>
      ) : null}
    </div>
  </div>
);
