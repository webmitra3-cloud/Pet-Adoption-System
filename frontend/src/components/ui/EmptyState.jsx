export const EmptyState = ({ title, description, action }) => (
  <div className="card-panel flex min-h-[220px] flex-col items-center justify-center gap-3 p-8 text-center">
    <h3 className="text-xl font-bold text-ink">{title}</h3>
    <p className="max-w-md text-sm text-muted">{description}</p>
    {action}
  </div>
);
