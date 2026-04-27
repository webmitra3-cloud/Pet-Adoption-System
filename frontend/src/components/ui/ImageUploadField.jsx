import { useEffect, useState } from "react";
import { MdClose, MdUpload } from "react-icons/md";

export const ImageUploadField = ({
  label,
  files,
  setFiles,
  existingUrls = [],
  setExistingUrls,
  multiple = false,
  helperText,
}) => {
  const [previewUrls, setPreviewUrls] = useState([]);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) {
      return;
    }

    if (multiple) {
      setFiles((current) => [...current, ...selectedFiles].slice(0, 6));
    } else {
      setFiles(selectedFiles.slice(0, 1));
      if (setExistingUrls) {
        setExistingUrls([]);
      }
    }

    event.target.value = "";
  };

  const removeSelectedFile = (index) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  const removeExistingFile = (imageUrl) => {
    if (!setExistingUrls) return;
    setExistingUrls((current) => current.filter((item) => item !== imageUrl));
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {helperText ? <p className="mt-1 text-xs text-muted">{helperText}</p> : null}
      </div>

      <label className="flex cursor-pointer items-center justify-center gap-3 rounded-3xl border border-dashed border-orange-200 bg-orange-50/80 px-5 py-5 text-sm font-semibold text-ink transition hover:border-primary/40 hover:bg-orange-50">
        <MdUpload className="text-primary" size={20} />
        <span>{multiple ? "Choose images from desktop" : "Choose image from desktop"}</span>
        <input type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handleChange} />
      </label>

      {(existingUrls.length > 0 || previewUrls.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {existingUrls.map((imageUrl) => (
            <div key={imageUrl} className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white">
              <img src={imageUrl} alt="Uploaded preview" className="h-40 w-full object-cover" />
              {setExistingUrls ? (
                <button
                  type="button"
                  onClick={() => removeExistingFile(imageUrl)}
                  className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-ink shadow"
                >
                  <MdClose size={18} />
                </button>
              ) : null}
            </div>
          ))}

          {previewUrls.map((imageUrl, index) => (
            <div
              key={`${imageUrl}-${index}`}
              className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white"
            >
              <img src={imageUrl} alt="Selected preview" className="h-40 w-full object-cover" />
              <button
                type="button"
                onClick={() => removeSelectedFile(index)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-ink shadow"
              >
                <MdClose size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
