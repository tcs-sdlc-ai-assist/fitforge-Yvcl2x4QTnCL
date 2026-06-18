import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useExportData, useDeleteAccount } from "@/api/hooks";
import { Button, Card, ConfirmDialog, Alert } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";

/* ------------------------------------------------------------------ */
/*  SVG Icons                                                          */
/* ------------------------------------------------------------------ */

const DownloadIcon: React.FC = () => (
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
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
    />
  </svg>
);

const TrashIcon: React.FC = () => (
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
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

const ExclamationIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
    />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  ExportDeletePage                                                   */
/* ------------------------------------------------------------------ */

export const ExportDeletePage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const exportMutation = useExportData();
  const deleteMutation = useDeleteAccount();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  /* ---- Export handler ---- */
  const handleExport = () => {
    exportMutation.mutate(undefined, {
      onSuccess: (response) => {
        try {
          const blob = new Blob([response.data], {
            type: "application/json",
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "fitforge-export.json";
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
          addToast("success", "Your data has been exported successfully.");
        } catch {
          addToast("error", "Failed to process the exported data.");
        }
      },
      onError: () => {
        addToast("error", "Failed to export your data. Please try again.");
      },
    });
  };

  /* ---- Delete handler ---- */
  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        addToast("success", "Your account has been deleted.");
        logout();
        navigate("/login");
      },
      onError: () => {
        addToast("error", "Failed to delete your account. Please try again.");
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Data Management</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Export or delete your personal data
        </p>
      </div>

      {/* ---- Export Section ---- */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-primary-600">
            <DownloadIcon />
          </span>
          <h2 className="text-lg font-semibold text-neutral-900">
            Export Your Data
          </h2>
        </div>

        <p className="text-sm text-neutral-600 mb-6">
          Export all your data as JSON. This includes your profile, workouts,
          nutrition logs, body metrics, progress photos metadata, and goals.
        </p>

        <Button
          variant="primary"
          loading={exportMutation.isPending}
          disabled={exportMutation.isPending}
          onClick={handleExport}
        >
          <DownloadIcon />
          {exportMutation.isPending ? "Exporting..." : "Export My Data"}
        </Button>
      </Card>

      {/* ---- Delete Section (Danger Zone) ---- */}
      <Card className="border-2 border-error p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-error">
            <ExclamationIcon />
          </span>
          <h2 className="text-lg font-semibold text-error">Danger Zone</h2>
        </div>

        <Alert variant="error" title="Warning">
          Permanently delete all your data. This action cannot be undone. All
          your workouts, nutrition logs, body metrics, progress photos, and
          account information will be permanently removed.
        </Alert>

        <div className="mt-6">
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            disabled={deleteMutation.isPending}
            onClick={() => setShowDeleteConfirm(true)}
          >
            <TrashIcon />
            {deleteMutation.isPending
              ? "Deleting..."
              : "Delete My Account"}
          </Button>
        </div>
      </Card>

      {/* ---- Confirm Dialog ---- */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Account"
        message="Are you sure? This will permanently delete all your data. This action cannot be undone."
        confirmLabel="Delete Everything"
        variant="danger"
      />
    </div>
  );
};

export default ExportDeletePage;
