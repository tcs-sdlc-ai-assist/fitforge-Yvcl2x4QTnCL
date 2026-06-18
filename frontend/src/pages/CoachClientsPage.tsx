import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  useClients,
  useLinkClient,
  useUpdateClientStatus,
} from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  Modal,
  DataTable,
  StatusBadge,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import { useToast } from "@/components/ui";
import type { Column } from "@/components/ui";
import type { CoachClient } from "@/types";

export const CoachClientsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    data: clients,
    isLoading,
    isError,
    refetch,
  } = useClients();

  const linkClientMutation = useLinkClient();
  const updateStatusMutation = useUpdateClientStatus();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState("");

  useEffect(() => {
    if (user && user.role !== "coach") {
      const timer = setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  if (!user || user.role !== "coach") {
    return (
      <div className="p-6">
        <Alert variant="error" title="Access Denied">
          Coach access only. Redirecting to dashboard...
        </Alert>
      </div>
    );
  }

  const handleInviteSubmit = () => {
    const trimmed = inviteEmail.trim();
    if (!trimmed) {
      setInviteError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setInviteError("Please enter a valid email address");
      return;
    }
    setInviteError("");
    linkClientMutation.mutate(
      { clientEmail: trimmed },
      {
        onSuccess: () => {
          addToast("success", `Invitation sent to ${trimmed}`);
          setInviteEmail("");
          setInviteOpen(false);
        },
        onError: () => {
          addToast("error", "Failed to send invitation. Please try again.");
        },
      }
    );
  };

  const handleRevoke = (client: CoachClient) => {
    updateStatusMutation.mutate(
      { linkId: client.id, data: { status: "revoked" } },
      {
        onSuccess: () => {
          addToast("success", `Access revoked for ${client.clientEmail}`);
        },
        onError: () => {
          addToast("error", "Failed to revoke access. Please try again.");
        },
      }
    );
  };

  const handleCloseInvite = () => {
    setInviteOpen(false);
    setInviteEmail("");
    setInviteError("");
  };

  const columns: Column<CoachClient>[] = [
    {
      key: "clientEmail",
      header: "Client Email",
      sortable: true,
      render: (row: CoachClient) => (
        <span className="font-medium text-neutral-900">
          {row.clientEmail}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (row: CoachClient) => <StatusBadge status={row.status} />,
    },
    {
      key: "consentTimestamp",
      header: "Consent Date",
      sortable: true,
      render: (row: CoachClient) =>
        row.consentTimestamp
          ? new Date(row.consentTimestamp).toLocaleDateString()
          : "—",
    },
    {
      key: "actions",
      header: "Actions",
      render: (row: CoachClient) => (
        <div className="flex items-center gap-2">
          {row.status === "active" && row.clientId && (
            <Link
              to={`/coach/adherence/${row.clientId}`}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              View Adherence
            </Link>
          )}
          {row.status === "active" && (
            <Button
              variant="danger"
              size="sm"
              loading={updateStatusMutation.isPending}
              onClick={() => handleRevoke(row)}
            >
              Revoke
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">My Clients</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage your coaching clients and invitations
          </p>
        </div>
        <Button variant="primary" onClick={() => setInviteOpen(true)}>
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Invite Client
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {isError && !isLoading && (
        <Card className="p-6">
          <EmptyState
            title="Failed to load clients"
            description="Something went wrong while fetching your client list."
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
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            }
            action={{ label: "Retry", onClick: () => refetch() }}
          />
        </Card>
      )}

      {!isLoading && !isError && clients && clients.length === 0 && (
        <Card className="p-6">
          <EmptyState
            title="No clients yet"
            description="Invite your first client to get started with coaching."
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            }
            action={{ label: "Invite Client", onClick: () => setInviteOpen(true) }}
          />
        </Card>
      )}

      {!isLoading && !isError && clients && clients.length > 0 && (
        <Card className="overflow-hidden">
          <DataTable<CoachClient>
            data={clients}
            columns={columns}
            searchable
            pagination
            pageSize={10}
            emptyMessage="No clients found"
            rowKey={(row) => row.id}
          />
        </Card>
      )}

      <Modal
        isOpen={inviteOpen}
        onClose={handleCloseInvite}
        title="Invite Client"
      >
        <form
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            handleInviteSubmit();
          }}
          className="space-y-4"
        >
          <FormField
            label="Client Email"
            name="clientEmail"
            type="email"
            value={inviteEmail}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setInviteEmail(e.target.value)
            }
            error={inviteError}
            required
            placeholder="client@example.com"
          />
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={handleCloseInvite}
              disabled={linkClientMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={linkClientMutation.isPending}
              disabled={linkClientMutation.isPending}
            >
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CoachClientsPage;
