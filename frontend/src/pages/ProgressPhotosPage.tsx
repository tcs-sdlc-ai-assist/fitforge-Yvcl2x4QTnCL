import { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useProgressPhotos, useCreateProgressPhoto } from "@/api/hooks";
import {
  Button,
  Card,
  Modal,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import type { ProgressPhoto } from "@/types";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ProgressPhotosPage: React.FC = () => {
  const { user } = useAuth();
  const { data: photos, isLoading, isError, error } = useProgressPhotos();
  const createPhoto = useCreateProgressPhoto();

  /* Modal state */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [photoDate, setPhotoDate] = useState<string>(todayISO());
  const [notes, setNotes] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Lightbox state */
  const [lightboxPhoto, setLightboxPhoto] = useState<ProgressPhoto | null>(null);

  /* Handlers */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setFileError("");
  };

  const handleOpenModal = () => {
    setPhotoDate(todayISO());
    setNotes("");
    setSelectedFile(null);
    setFileError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setFileError("Please select a photo to upload");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("date", photoDate);
    if (notes.trim()) {
      formData.append("notes", notes.trim());
    }

    try {
      await createPhoto.mutateAsync(formData as unknown as Parameters<typeof createPhoto.mutateAsync>[0]);
      setIsModalOpen(false);
      setSelectedFile(null);
      setNotes("");
      setPhotoDate(todayISO());
    } catch {
      /* error is surfaced via mutation state */
    }
  };

  /* Loading state */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* Error state */
  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Alert variant="error" title="Failed to load progress photos">
          {(error as Error)?.message ?? "An unexpected error occurred. Please try again."}
        </Alert>
      </div>
    );
  }

  const photoList: ProgressPhoto[] = Array.isArray(photos) ? photos : [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Progress Photos</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Capture your transformation with progress photos
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenModal}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          Upload Photo
        </Button>
      </div>

      {/* Photo gallery */}
      {photoList.length === 0 ? (
        <EmptyState
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
          title="No progress photos yet"
          description="Upload your first photo to start tracking your visual progress."
          action={{ label: "Upload Photo", onClick: handleOpenModal }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photoList.map((photo) => (
            <Card key={photo.id} hover className="overflow-hidden">
              <button
                type="button"
                className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-xl"
                onClick={() => setLightboxPhoto(photo)}
                aria-label={`View photo from ${formatDate(photo.date)}`}
              >
                <div className="relative aspect-square bg-neutral-100">
                  <img
                    src={photo.photoUrl}
                    alt={`Progress photo from ${formatDate(photo.date)}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-neutral-900">
                    {formatDate(photo.date)}
                  </p>
                  {photo.notes && (
                    <p className="mt-1 line-clamp-2 text-sm text-neutral-500">
                      {photo.notes}
                    </p>
                  )}
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Photo Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Upload Progress Photo">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File input */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="photo-file" className="text-sm font-medium text-neutral-700">
              Photo <span className="ml-1 text-error" aria-hidden="true">*</span>
            </label>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                Choose File
              </Button>
              <span className="truncate text-sm text-neutral-500">
                {selectedFile ? selectedFile.name : "No file selected"}
              </span>
            </div>
            <input
              ref={fileInputRef}
              id="photo-file"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              aria-required="true"
              aria-invalid={!!fileError}
              aria-describedby={fileError ? "photo-file-error" : undefined}
            />
            {fileError && (
              <p id="photo-file-error" role="alert" className="text-xs text-error">
                {fileError}
              </p>
            )}
          </div>

          {/* Date */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="photo-date" className="text-sm font-medium text-neutral-700">
              Date <span className="ml-1 text-error" aria-hidden="true">*</span>
            </label>
            <input
              id="photo-date"
              type="date"
              value={photoDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhotoDate(e.target.value)}
              aria-required="true"
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="photo-notes" className="text-sm font-medium text-neutral-700">
              Notes <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <textarea
              id="photo-notes"
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              rows={3}
              placeholder="How are you feeling? Any observations?"
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          {createPhoto.isError && (
            <Alert variant="error">
              {(createPhoto.error as Error)?.message ?? "Failed to upload photo. Please try again."}
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={createPhoto.isPending}
              disabled={createPhoto.isPending}
            >
              Upload
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lightbox Modal */}
      <Modal
        isOpen={lightboxPhoto !== null}
        onClose={() => setLightboxPhoto(null)}
        title={lightboxPhoto ? `Photo — ${formatDate(lightboxPhoto.date)}` : "Photo"}
      >
        {lightboxPhoto && (
          <div className="space-y-3">
            <img
              src={lightboxPhoto.photoUrl}
              alt={`Progress photo from ${formatDate(lightboxPhoto.date)}`}
              className="w-full rounded-lg"
            />
            {lightboxPhoto.notes && (
              <p className="text-sm text-neutral-600">{lightboxPhoto.notes}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProgressPhotosPage;
