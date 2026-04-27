import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImageUploadField } from "../../components/ui/ImageUploadField";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { siteContentService } from "../../services/siteContentService";
import { getImageSrc } from "../../utils/image";

const HomeBannerPage = () => {
  const [existingBanner, setExistingBanner] = useState([]);
  const [bannerFiles, setBannerFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadBanner = async () => {
      try {
        setLoading(true);
        const response = await siteContentService.getHomeContent();
        const banner = response.content?.homeHeroImage || "";
        setExistingBanner(banner ? [banner] : []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load home banner");
      } finally {
        setLoading(false);
      }
    };

    loadBanner();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("homeHeroImage", existingBanner[0] || "");

      if (bannerFiles[0]) {
        payload.append("homeHeroImageFile", bannerFiles[0]);
      }

      const response = await siteContentService.updateHomeContent(payload);
      const banner = response.content?.homeHeroImage || "";

      setExistingBanner(banner ? [banner] : []);
      setBannerFiles([]);
      toast.success("Home banner updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update home banner");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading home banner..." />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card-panel p-6 md:p-8">
        <p className="soft-label">Home banner</p>
        <h1 className="section-title">Manage the home page banner image</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
          Upload the main image shown in the public home page hero section. Choose a wide desktop image for the best result.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="card-panel overflow-hidden p-4">
          <div className="relative overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-4 shadow-card">
            <img
              src={getImageSrc(existingBanner[0])}
              alt="Current home banner preview"
              className="h-[420px] w-full rounded-[1.5rem] object-cover"
            />
            <div className="absolute bottom-10 left-10 max-w-xs rounded-[1.5rem] bg-white/90 p-5 shadow-card backdrop-blur">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-secondary">PawPets</p>
              <h2 className="mt-2 text-2xl font-black text-ink">Adopt with confidence</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                This is how the current banner appears on the public home page.
              </p>
            </div>
          </div>
        </div>

        <div className="card-panel space-y-5 p-6 md:p-8">
          <ImageUploadField
            label="Home banner image"
            files={bannerFiles}
            setFiles={setBannerFiles}
            existingUrls={existingBanner}
            setExistingUrls={setExistingBanner}
            helperText="Choose the home page banner image from your desktop. Remove the current image and save if you want to go back to the default placeholder."
          />

          <button type="submit" className="btn-primary w-full md:w-fit" disabled={submitting}>
            {submitting ? "Saving..." : "Save banner"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default HomeBannerPage;
