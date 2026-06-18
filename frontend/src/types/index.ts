export interface User {
  id: string;
  email: string;
  name: string;
  role: "user" | "coach";
  goal?: string;
  targets?: Record<string, number>;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment?: string;
  isCustom: boolean;
  ownerId?: string;
}

export interface PlanExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  targetWeight?: number;
}

export interface PlanDay {
  name: string;
  exercises: PlanExercise[];
}

export interface Plan {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  days: PlanDay[];
  createdAt: string;
  updatedAt: string;
}

export interface SetLog {
  exerciseId: string;
  weight: number;
  reps: number;
  rpe?: number;
}

export interface Session {
  id: string;
  userId: string;
  planDayRef?: string;
  date: string;
  setLogs: SetLog[];
  notes?: string;
  createdAt: string;
}

export interface MealItem {
  foodId: string;
  qty: number;
}

export interface MealLog {
  id: string;
  userId: string;
  date: string;
  items: MealItem[];
  createdAt: string;
}

export interface Food {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
}

export interface BodyMetrics {
  id: string;
  userId: string;
  date: string;
  weight?: number;
  measurements?: Record<string, number>;
}

export interface ProgressPhoto {
  id: string;
  userId: string;
  date: string;
  photoUrl: string;
  storageRef: string;
  notes?: string;
}

export interface Goal {
  id: string;
  userId: string;
  targetWeight?: number;
  calorieTarget?: number;
  macroTargets?: {
    protein?: number;
    carbs?: number;
    fat?: number;
  };
}

export interface CoachClient {
  id: string;
  coachId: string;
  clientId?: string;
  clientEmail: string;
  status: "pending" | "active" | "revoked";
  consentTimestamp?: string;
  revokedTimestamp?: string;
}

export interface PlanAssignment {
  id: string;
  coachId: string;
  clientId: string;
  planId: string;
  status: "assigned" | "completed";
  assignedAt: string;
  completedAt?: string;
}

export interface AdherenceStats {
  clientId: string;
  workoutCompletionRate: number;
  nutritionLoggingRate: number;
  streak: number;
}

export interface StrengthTrendPoint {
  date: string;
  oneRm: number;
  volume: number;
}

export interface VolumeTrendPoint {
  date: string;
  totalVolume: number;
}

export interface MacrosTrendPoint {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface BodyTrendPoint {
  date: string;
  weight: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  role: "user" | "coach";
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
