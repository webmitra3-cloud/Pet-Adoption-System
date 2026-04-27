export const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
    <p className="text-sm font-medium text-muted">{label}</p>
  </div>
);
