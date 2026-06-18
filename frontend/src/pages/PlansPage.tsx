import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlans, useCreatePlan } from "@/api/hooks";
import {
  Button,
  Card,
  FormField,
  Modal,
  EmptyState,
  LoadingSpinner,
  Alert,
} from "@/components/ui";
import { useToast } from "@/components/ui";
import type { Plan } from "@/types";

interface PlanFormState {
  name: string;
  description: string;
}

const initialFormState: PlanFormState = {
  name: "",
  description: "",
};

export const PlansPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<PlanFormState>(initialFormState);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof PlanFormState, string>>>({});

  const { data, isLoading, isError, error } = usePlans();
  const createPlan = useCreatePlan();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const plans: Plan[] = Array.isArray(data) ? data : [];

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof PlanFormState]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof PlanFormState, string>> = {};
    if (!form.name.trim()) {
      errors.name = "Plan name is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const result = await createPlan.mutateAsync({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        days: [],
      });
      addToast("success", "Workout plan created successfully");
      setForm(initialFormState);
      setFormErrors({});
      setIsModalOpen(false);
      if (result?.data?.id) {
        navigate(`/plans/${result.data.id}`);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create plan";
      addToast("error", message);
    }
  };

  const handleOpenModal = () => {
    setForm(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const formatDate = (dateStr: string): string => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Failed to load plans">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again."}
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Workout Plans</h1>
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Create Plan
        </Button>
      </div>

      {/* Plans List */}
      {plans.length === 0 ? (
        <EmptyState
          title="No workout plans yet"
          description="Create your first workout plan to start organizing your training."
          action={{ label: "Create Plan", onClick: handleOpenModal }}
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link
              key={plan.id}
              to={`/plans/${plan.id}`}
              className="group block rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <Card hover className="p-5 transition-shadow duration-200">
                <div className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors duration-150">
                    {plan.name}
                  </h3>
                  {plan.description && (
                    <p className="text-sm text-neutral-500 line-clamp-2">
                      {plan.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-neutral-500">
                    <div className="flex items-center gap-1.5">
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
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      {plan.days.length} {plan.days.length === 1 ? "day" : "days"}
                    </div>
                    <div className="flex items-center gap-1.5">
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
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {formatDate(plan.createdAt)}
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Create Plan Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Workout Plan"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Plan Name"
            name="name"
            value={form.name}
            onChange={handleFormChange}
            error={formErrors.name}
            required
            placeholder="e.g. Push Pull Legs"
          />

          <FormField
            label="Description"
            name="description"
            value={form.description}
            onChange={handleFormChange}
            placeholder="Optional description of your plan"
          />

          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={createPlan.isPending}
              disabled={createPlan.isPending}
            >
              Create Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PlansPage;
