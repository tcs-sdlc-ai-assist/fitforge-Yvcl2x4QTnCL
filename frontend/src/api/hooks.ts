import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseQueryOptions } from "@tanstack/react-query";
import {
  getExercises,
  getExercise,
  createExercise,
  updateExercise,
  deleteExercise,
  getPlans,
  getPlan,
  createPlan,
  updatePlan,
  deletePlan,
  getSessions,
  getSession,
  createSession,
  getMealLogs,
  getMealLog,
  createMealLog,
  searchFoods,
  getBodyMetrics,
  createBodyMetrics,
  getProgressPhotos,
  createProgressPhoto,
  getGoal,
  createGoal,
  updateGoal,
  getClients,
  linkClient,
  updateClientStatus,
  getAssignments,
  assignPlan,
  getAdherence,
  getStrengthTrend,
  getVolumeTrend,
  getMacrosTrend,
  getBodyTrend,
  exportData,
  deleteAccount,
} from "./endpoints";

// Query keys
const queryKeys = {
  exercises: (params?: Record<string, string | number>) =>
    ["exercises", params] as const,
  exercise: (id: string) => ["exercises", id] as const,
  plans: () => ["plans"] as const,
  plan: (id: string) => ["plans", id] as const,
  sessions: (params?: Record<string, string | number>) =>
    ["sessions", params] as const,
  session: (id: string) => ["sessions", id] as const,
  mealLogs: (params?: Record<string, string | number>) =>
    ["mealLogs", params] as const,
  mealLog: (id: string) => ["mealLogs", id] as const,
  foods: (query: string) => ["foods", query] as const,
  bodyMetrics: (params?: Record<string, string | number>) =>
    ["bodyMetrics", params] as const,
  progressPhotos: () => ["progressPhotos"] as const,
  goal: () => ["goal"] as const,
  clients: () => ["clients"] as const,
  assignments: (clientId?: string) => ["assignments", clientId] as const,
  adherence: (clientId: string) => ["adherence", clientId] as const,
  strengthTrend: (params: Record<string, string | number>) =>
    ["strengthTrend", params] as const,
  volumeTrend: (params: Record<string, string | number>) =>
    ["volumeTrend", params] as const,
  macrosTrend: (params: Record<string, string | number>) =>
    ["macrosTrend", params] as const,
  bodyTrend: (params: Record<string, string | number>) =>
    ["bodyTrend", params] as const,
};

// Exercise hooks
export const useExercises = (params?: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.exercises(params),
    queryFn: () => getExercises(params).then((res) => res.data),
  });
};

export const useExercise = (id: string) => {
  return useQuery({
    queryKey: queryKeys.exercise(id),
    queryFn: () => getExercise(id).then((res) => res.data),
    enabled: !!id,
  });
};

export const useCreateExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    },
  });
};

export const useUpdateExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateExercise>[1] }) =>
      updateExercise(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    },
  });
};

export const useDeleteExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    },
  });
};

// Plan hooks
export const usePlans = () => {
  return useQuery({
    queryKey: queryKeys.plans(),
    queryFn: () => getPlans().then((res) => res.data),
  });
};

export const usePlan = (id: string) => {
  return useQuery({
    queryKey: queryKeys.plan(id),
    queryFn: () => getPlan(id).then((res) => res.data),
    enabled: !!id,
  });
};

export const useCreatePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
    },
  });
};

export const useUpdatePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updatePlan>[1] }) =>
      updatePlan(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
    },
  });
};

export const useDeletePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
    },
  });
};

// Session hooks
export const useSessions = (params?: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.sessions(params),
    queryFn: () => getSessions(params).then((res) => res.data),
  });
};

export const useSession = (id: string) => {
  return useQuery({
    queryKey: queryKeys.session(id),
    queryFn: () => getSession(id).then((res) => res.data),
    enabled: !!id,
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
};

// Meal hooks
export const useMealLogs = (params?: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.mealLogs(params),
    queryFn: () => getMealLogs(params).then((res) => res.data),
  });
};

export const useMealLog = (id: string) => {
  return useQuery({
    queryKey: queryKeys.mealLog(id),
    queryFn: () => getMealLog(id).then((res) => res.data),
    enabled: !!id,
  });
};

export const useCreateMealLog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMealLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mealLogs"] });
    },
  });
};

// Food hooks
export const useFoods = (query: string) => {
  return useQuery({
    queryKey: queryKeys.foods(query),
    queryFn: () => searchFoods(query).then((res) => res.data),
    enabled: query.length > 0,
  });
};

// Body Metrics hooks
export const useBodyMetrics = (params?: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.bodyMetrics(params),
    queryFn: () => getBodyMetrics(params).then((res) => res.data),
  });
};

export const useCreateBodyMetrics = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBodyMetrics,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bodyMetrics"] });
    },
  });
};

// Progress Photo hooks
export const useProgressPhotos = () => {
  return useQuery({
    queryKey: queryKeys.progressPhotos(),
    queryFn: () => getProgressPhotos().then((res) => res.data),
  });
};

export const useCreateProgressPhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProgressPhoto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progressPhotos"] });
    },
  });
};

// Goal hooks
export const useGoal = () => {
  return useQuery({
    queryKey: queryKeys.goal(),
    queryFn: () => getGoal().then((res) => res.data),
  });
};

export const useCreateGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goal"] });
    },
  });
};

export const useUpdateGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateGoal>[1] }) =>
      updateGoal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goal"] });
    },
  });
};

// Coach hooks
export const useClients = () => {
  return useQuery({
    queryKey: queryKeys.clients(),
    queryFn: () => getClients().then((res) => res.data),
  });
};

export const useLinkClient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: linkClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
};

export const useUpdateClientStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      linkId,
      data,
    }: {
      linkId: string;
      data: { status: "active" | "revoked" };
    }) => updateClientStatus(linkId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
};

export const useAssignments = (clientId?: string) => {
  return useQuery({
    queryKey: queryKeys.assignments(clientId),
    queryFn: () => getAssignments(clientId).then((res) => res.data),
  });
};

export const useAssignPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
};

export const useAdherence = (clientId: string) => {
  return useQuery({
    queryKey: queryKeys.adherence(clientId),
    queryFn: () => getAdherence(clientId).then((res) => res.data),
    enabled: !!clientId,
  });
};

// Progress / Trend hooks
export const useStrengthTrend = (params: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.strengthTrend(params),
    queryFn: () => getStrengthTrend(params).then((res) => res.data),
  });
};

export const useVolumeTrend = (params: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.volumeTrend(params),
    queryFn: () => getVolumeTrend(params).then((res) => res.data),
  });
};

export const useMacrosTrend = (params: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.macrosTrend(params),
    queryFn: () => getMacrosTrend(params).then((res) => res.data),
  });
};

export const useBodyTrend = (params: Record<string, string | number>) => {
  return useQuery({
    queryKey: queryKeys.bodyTrend(params),
    queryFn: () => getBodyTrend(params).then((res) => res.data),
  });
};

// Compliance hooks
export const useExportData = () => {
  return useMutation({
    mutationFn: exportData,
  });
};

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: deleteAccount,
  });
};
