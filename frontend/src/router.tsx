import React, { Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { LoadingSpinner } from "@/components/ui";

const DashboardPage = React.lazy(() => import("@/pages/DashboardPage"));
const LoginPage = React.lazy(() => import("@/pages/LoginPage"));
const SignupPage = React.lazy(() => import("@/pages/SignupPage"));
const ExercisesPage = React.lazy(() => import("@/pages/ExercisesPage"));
const PlansPage = React.lazy(() => import("@/pages/PlansPage"));
const PlanDetailPage = React.lazy(() => import("@/pages/PlanDetailPage"));
const WorkoutsPage = React.lazy(() => import("@/pages/WorkoutsPage"));
const WorkoutDetailPage = React.lazy(() => import("@/pages/WorkoutDetailPage"));
const NutritionPage = React.lazy(() => import("@/pages/NutritionPage"));
const BodyMetricsPage = React.lazy(() => import("@/pages/BodyMetricsPage"));
const ProgressPhotosPage = React.lazy(() => import("@/pages/ProgressPhotosPage"));
const GoalsPage = React.lazy(() => import("@/pages/GoalsPage"));
const ProgressPage = React.lazy(() => import("@/pages/ProgressPage"));
const CoachClientsPage = React.lazy(() => import("@/pages/CoachClientsPage"));
const CoachAdherencePage = React.lazy(() => import("@/pages/CoachAdherencePage"));
const SettingsPage = React.lazy(() => import("@/pages/SettingsPage"));
const ExportDeletePage = React.lazy(() => import("@/pages/ExportDeletePage"));

const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    }
  >
    {children}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <SuspenseWrapper>
        <LoginPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: "/signup",
    element: (
      <SuspenseWrapper>
        <SignupPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <SuspenseWrapper>
            <DashboardPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "exercises",
        element: (
          <SuspenseWrapper>
            <ExercisesPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "plans",
        element: (
          <SuspenseWrapper>
            <PlansPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "plans/:id",
        element: (
          <SuspenseWrapper>
            <PlanDetailPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "workouts",
        element: (
          <SuspenseWrapper>
            <WorkoutsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "workouts/:id",
        element: (
          <SuspenseWrapper>
            <WorkoutDetailPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "nutrition",
        element: (
          <SuspenseWrapper>
            <NutritionPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "body-metrics",
        element: (
          <SuspenseWrapper>
            <BodyMetricsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "progress-photos",
        element: (
          <SuspenseWrapper>
            <ProgressPhotosPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "goals",
        element: (
          <SuspenseWrapper>
            <GoalsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "progress",
        element: (
          <SuspenseWrapper>
            <ProgressPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "coach/clients",
        element: (
          <SuspenseWrapper>
            <CoachClientsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "coach/adherence/:clientId",
        element: (
          <SuspenseWrapper>
            <CoachAdherencePage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "settings",
        element: (
          <SuspenseWrapper>
            <SettingsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "export",
        element: (
          <SuspenseWrapper>
            <ExportDeletePage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
]);
