import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="page-section">
    <div className="container-shell">
      <div className="card-panel mx-auto max-w-2xl p-10 text-center">
        <p className="soft-label">404</p>
        <h1 className="mt-3 text-5xl font-black text-ink">Page not found</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          The page you’re looking for does not exist or may have been moved.
        </p>
        <Link to="/" className="btn-primary mt-8">
          Return home
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
