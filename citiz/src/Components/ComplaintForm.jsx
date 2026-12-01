import React, { useEffect, useRef, useState } from "react";

const MAX_SIZE_MB = 5;

export function ComplaintForm({open,onClose, onSubmit }) {
  const fileInputRef = useRef(null);
  const [image, setImage] = useState(null); // the File
  const [preview, setPreview] = useState(""); // temporary URL to show the photo
  const [location, setLocation] = useState("");
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Free the preview URL when it changes or the form closes.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!open) {
    return null;
  }

  const chooseFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((e) => ({ ...e, image: "Please choose an image file." }));
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setErrors((e) => ({
        ...e,
        image: `Image must be smaller than ${MAX_SIZE_MB} MB.`,
      }));
      return;
    }

    setErrors((e) => ({ ...e, image: "" }));
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    chooseFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!image) newErrors.image = "Please add a photo of the problem.";
    if (!location.trim()) newErrors.location = "Please enter the location.";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const data = new FormData();
    data.append("image", image);
    data.append("location", location.trim());

    // Send `data` to your API here, e.g. fetch("/api/complaints", { method: "POST", body: data })
    if (onSubmit) onSubmit(data);

    setSubmitted(true);
    removeImage();
    setLocation("");
  };

  return (
<section className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6">
  <div className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6">
    <button
  type="button"
  onClick={onClose}
  className="absolute right-4 top-4 text-xl text-slate-500 hover:text-black"
>
  ✕
</button>
    

      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Report a problem
        </h2>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Add a photo and tell us where it is. We will take it from there.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        {/* Image upload */}
        <label className="mb-2 block font-medium text-slate-800">
          Photo of the problem
        </label>

        {preview ? (
          <div className="relative overflow-hidden rounded-xl border border-slate-200">
            <img
              src={preview}
              alt="Selected problem"
              className="h-56 w-full object-cover"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-medium text-slate-800 shadow hover:bg-white"
            >
              Remove
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors ${
              dragging
                ? "border-slate-900 bg-slate-50"
                : "border-slate-300 hover:border-slate-500 hover:bg-slate-50"
            }`}
          >
            <p className="font-medium text-slate-800">
              Tap to take or choose a photo
            </p>
            <p className="mt-1 text-sm text-slate-500">
              or drag and drop it here (max {MAX_SIZE_MB} MB)
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => chooseFile(e.target.files?.[0])}
          className="hidden"
        />

        {errors.image && (
          <p className="mt-2 text-sm text-red-600">{errors.image}</p>
        )}

        {/* Location */}
        <label
          htmlFor="location"
          className="mb-2 mt-6 block font-medium text-slate-800"
        >
          Location
        </label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Near Digha Ghat, Patna"
          className={`w-full rounded-xl border px-4 py-3 text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-900 ${
            errors.location ? "border-red-500" : "border-slate-300"
          }`}
        />
        {errors.location && (
          <p className="mt-2 text-sm text-red-600">{errors.location}</p>
        )}

        <button
          type="submit"
          className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white transition-colors hover:bg-slate-700"
        >
          Submit complaint
        </button>

        {submitted && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-700">
            Thank you! Your complaint has been submitted.
          </p>
        )}
      </form>
      </div>
    </section>
  );
}

export default ComplaintForm;