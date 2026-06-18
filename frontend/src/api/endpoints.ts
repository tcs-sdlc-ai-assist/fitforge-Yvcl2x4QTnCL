import type { AxiosResponse } from "axios";
import api from "./client";
import type {
  LoginRequest,
  SignupRequest,
  TokenResponse,
  Exercise,
  Plan,
  Session,
  MealLog,
  Food,
  BodyMetrics,
  ProgressPhoto,
  Goal,
  CoachClient,
  PlanAssignment,
  AdherenceStats,
  StrengthTrendPoint,
  VolumeTrendPoint,
  MacrosTrendPoint,
  BodyTrendPoint,
  PaginatedResponse,
} from "@/types";

// Auth
export const login = (
  data: LoginRequest
): Promise<AxiosResponse<TokenResponse>> => {
  return api.post("/api/v1/auth/login", data);
};

export const signup = (
  data: SignupRequest
): Promise<AxiosResponse<TokenResponse>> => {
  return api.post("/api/v1/auth/signup", data);
};

// Exercises
export const getExercises = (
  params?: Record<string, string | number>
): Promise<AxiosResponse<PaginatedResponse<Exercise>>> => {
  return api.get("/api/v1/exercises", { params });
};

export const getExercise = (
  id: string
): Promise<AxiosResponse<Exercise>> => {
  return api.get(`/api/v1/exercises/${id}`);
};

export const createExercise = (
  data: Partial<Exercise>
): Promise<AxiosResponse<Exercise>> => {
  return api.post("/api/v1/exercises", data);
};

export const updateExercise = (
  id: string,
  data: Partial<Exercise>
): Promise<AxiosResponse<Exercise>> => {
  return api.put(`/api/v1/exercises/${id}`, data);
};

export const deleteExercise = (
  id: string
): Promise<AxiosResponse<void>> => {
  return api.delete(`/api/v1/exercises/${id}`);
};

// Plans
export const getPlans = (): Promise<AxiosResponse<Plan[]>> => {
  return api.get("/api/v1/plans");
};

export const getPlan = (id: string): Promise<AxiosResponse<Plan>> => {
  return api.get(`/api/v1/plans/${id}`);
};

export const createPlan = (
  data: Partial<Plan>
): Promise<AxiosResponse<Plan>> => {
  return api.post("/api/v1/plans", data);
};

export const updatePlan = (
  id: string,
  data: Partial<Plan>
): Promise<AxiosResponse<Plan>> => {
  return api.put(`/api/v1/plans/${id}`, data);
};

export const deletePlan = (
  id: string
): Promise<AxiosResponse<void>> => {
  return api.delete(`/api/v1/plans/${id}`);
};

// Sessions
export const getSessions = (
  params?: Record<string, string | number>
): Promise<AxiosResponse<PaginatedResponse<Session>>> => {
  return api.get("/api/v1/sessions", { params });
};

export const getSession = (
  id: string
): Promise<AxiosResponse<Session>> => {
  return api.get(`/api/v1/sessions/${id}`);
};

export const createSession = (
  data: Partial<Session>
): Promise<AxiosResponse<Session>> => {
  return api.post("/api/v1/sessions", data);
};

// Meals
export const getMealLogs = (
  params?: Record<string, string | number>
): Promise<AxiosResponse<PaginatedResponse<MealLog>>> => {
  return api.get("/api/v1/meals", { params });
};

export const getMealLog = (
  id: string
): Promise<AxiosResponse<MealLog>> => {
  return api.get(`/api/v1/meals/${id}`);
};

export const createMealLog = (
  data: Partial<MealLog>
): Promise<AxiosResponse<MealLog>> => {
  return api.post("/api/v1/meals", data);
};

// Foods
export const searchFoods = (
  query: string
): Promise<AxiosResponse<Food[]>> => {
  return api.get("/api/v1/foods", { params: { q: query } });
};

// Body Metrics
export const getBodyMetrics = (
  params?: Record<string, string | number>
): Promise<AxiosResponse<PaginatedResponse<BodyMetrics>>> => {
  return api.get("/api/v1/body-metrics", { params });
};

export const createBodyMetrics = (
  data: Partial<BodyMetrics>
): Promise<AxiosResponse<BodyMetrics>> => {
  return api.post("/api/v1/body-metrics", data);
};

// Progress Photos
export const getProgressPhotos = (): Promise<
  AxiosResponse<ProgressPhoto[]>
> => {
  return api.get("/api/v1/progress-photos");
};

export const createProgressPhoto = (
  data: FormData
): Promise<AxiosResponse<ProgressPhoto>> => {
  return api.post("/api/v1/progress-photos", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Goals
export const getGoal = (): Promise<AxiosResponse<Goal>> => {
  return api.get("/api/v1/goals");
};

export const createGoal = (
  data: Partial<Goal>
): Promise<AxiosResponse<Goal>> => {
  return api.post("/api/v1/goals", data);
};

export const updateGoal = (
  id: string,
  data: Partial<Goal>
): Promise<AxiosResponse<Goal>> => {
  return api.put(`/api/v1/goals/${id}`, data);
};

// Coach
export const getClients = (): Promise<AxiosResponse<CoachClient[]>> => {
  return api.get("/api/v1/coach/clients");
};

export const linkClient = (data: {
  clientEmail: string;
}): Promise<AxiosResponse<CoachClient>> => {
  return api.post("/api/v1/coach/clients", data);
};

export const updateClientStatus = (
  linkId: string,
  data: { status: "active" | "revoked" }
): Promise<AxiosResponse<CoachClient>> => {
  return api.patch(`/api/v1/coach/clients/${linkId}`, data);
};

export const getAssignments = (
  clientId?: string
): Promise<AxiosResponse<PlanAssignment[]>> => {
  return api.get("/api/v1/coach/assignments", {
    params: clientId ? { clientId } : undefined,
  });
};

export const assignPlan = (data: {
  clientId: string;
  planId: string;
}): Promise<AxiosResponse<PlanAssignment>> => {
  return api.post("/api/v1/coach/assignments", data);
};

export const getAdherence = (
  clientId: string
): Promise<AxiosResponse<AdherenceStats>> => {
  return api.get(`/api/v1/coach/adherence/${clientId}`);
};

// Progress / Trends
export const getStrengthTrend = (
  params: Record<string, string | number>
): Promise<AxiosResponse<StrengthTrendPoint[]>> => {
  return api.get("/api/v1/progress/strength", { params });
};

export const getVolumeTrend = (
  params: Record<string, string | number>
): Promise<AxiosResponse<VolumeTrendPoint[]>> => {
  return api.get("/api/v1/progress/volume", { params });
};

export const getMacrosTrend = (
  params: Record<string, string | number>
): Promise<AxiosResponse<MacrosTrendPoint[]>> => {
  return api.get("/api/v1/progress/macros", { params });
};

export const getBodyTrend = (
  params: Record<string, string | number>
): Promise<AxiosResponse<BodyTrendPoint[]>> => {
  return api.get("/api/v1/progress/body", { params });
};

// Compliance
export const exportData = (): Promise<AxiosResponse<Blob>> => {
  return api.get("/api/v1/compliance/export", { responseType: "blob" });
};

export const deleteAccount = (): Promise<AxiosResponse<void>> => {
  return api.delete("/api/v1/compliance/account");
};
