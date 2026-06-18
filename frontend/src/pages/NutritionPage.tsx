import { useState, useMemo, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useMealLogs, useFoods, useCreateMealLog, useGoal } from "@/api/hooks";
import {
  Button,
  Card,
  Modal,
  LoadingSpinner,
  EmptyState,
  Alert,
} from "@/components/ui";
import { MacroSummary } from "@/components/nutrition/MacroSummary";
import { FoodSearch } from "@/components/nutrition/FoodSearch";
import type { MealLog, MealItem, Food } from "@/types";

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const NutritionPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(
    formatDate(new Date())
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [pendingItems, setPendingItems] = useState<MealItem[]>([]);

  const {
    data: mealLogsData,
    isLoading: mealsLoading,
    isError: mealsError,
  } = useMealLogs({ date: selectedDate });

  const { data: goalData } = useGoal();

  const createMealLog = useCreateMealLog();

  const mealLogs: MealLog[] = useMemo(() => {
    if (!mealLogsData) return [];
    if (Array.isArray(mealLogsData)) return mealLogsData;
    if ("items" in mealLogsData) return (mealLogsData as { items: MealLog[] }).items;
    return [];
  }, [mealLogsData]);

  const allFoodIds = useMemo(() => {
    const ids = new Set<string>();
    mealLogs.forEach((log) => {
      log.items.forEach((item) => ids.add(item.foodId));
    });
    pendingItems.forEach((item) => ids.add(item.foodId));
    return Array.from(ids);
  }, [mealLogs, pendingItems]);

  const foodQueries = allFoodIds.map((id) => useFoods(id));

  const foodMap = useMemo(() => {
    const map = new Map<string, Food>();
    foodQueries.forEach((q) => {
      if (q.data) {
        const foods = Array.isArray(q.data) ? q.data : [q.data];
        foods.forEach((f: Food) => {
          if (f && f.id) {
            map.set(f.id, f);
          }
        });
      }
    });
    return map;
  }, [foodQueries]);

  const dailyMacros = useMemo(() => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;

    mealLogs.forEach((log) => {
      log.items.forEach((item) => {
        const food = foodMap.get(item.foodId);
        if (food) {
          calories += food.kcal * item.qty;
          protein += food.protein * item.qty;
          carbs += food.carbs * item.qty;
          fat += food.fat * item.qty;
        }
      });
    });

    return { calories, protein, carbs, fat };
  }, [mealLogs, foodMap]);

  const macroTargets = useMemo(() => {
    if (!goalData) return undefined;
    const goal = goalData;
    return {
      calories: goal.calorieTarget,
      protein: goal.macroTargets?.protein,
      carbs: goal.macroTargets?.carbs,
      fat: goal.macroTargets?.fat,
    };
  }, [goalData]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const handleFoodSelect = useCallback((foodId: string, qty: number) => {
    setPendingItems((prev) => [...prev, { foodId, qty }]);
  }, []);

  const handleRemovePendingItem = useCallback((index: number) => {
    setPendingItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSaveMeal = useCallback(async () => {
    if (pendingItems.length === 0) return;

    try {
      await createMealLog.mutateAsync({
        userId: user?.id,
        date: selectedDate,
        items: pendingItems,
      });
      setPendingItems([]);
      setIsAddModalOpen(false);
    } catch {
      // Error is handled by the mutation state
    }
  }, [pendingItems, createMealLog, user?.id, selectedDate]);

  const handleOpenModal = () => {
    setPendingItems([]);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setPendingItems([]);
    setIsAddModalOpen(false);
  };

  const getMealItemMacros = (item: MealItem) => {
    const food = foodMap.get(item.foodId);
    if (!food) return { name: "Unknown food", calories: 0, protein: 0, carbs: 0, fat: 0 };
    return {
      name: food.name,
      calories: food.kcal * item.qty,
      protein: food.protein * item.qty,
      carbs: food.carbs * item.qty,
      fat: food.fat * item.qty,
    };
  };

  const getMealTotalMacros = (items: MealItem[]) => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;

    items.forEach((item) => {
      const macros = getMealItemMacros(item);
      calories += macros.calories;
      protein += macros.protein;
      carbs += macros.carbs;
      fat += macros.fat;
    });

    return { calories, protein, carbs, fat };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Nutrition Log</h1>
        <div className="flex items-center gap-3">
          <label htmlFor="nutrition-date" className="sr-only">
            Select date
          </label>
          <input
            id="nutrition-date"
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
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
            Add Meal
          </Button>
        </div>
      </div>

      {mealsLoading && (
        <div className="flex items-center justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {mealsError && (
        <Alert variant="error" title="Error loading meals">
          Something went wrong while loading your nutrition data. Please try
          refreshing the page.
        </Alert>
      )}

      {!mealsLoading && !mealsError && (
        <>
          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-500">
              Daily Summary — {selectedDate}
            </h2>
            <MacroSummary
              calories={dailyMacros.calories}
              protein={dailyMacros.protein}
              carbs={dailyMacros.carbs}
              fat={dailyMacros.fat}
              targets={macroTargets}
            />
          </Card>

          {mealLogs.length === 0 ? (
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
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              }
              title="No meals logged"
              description={`You haven't logged any meals for ${selectedDate}. Click "Add Meal" to get started.`}
              action={{
                label: "Add Meal",
                onClick: handleOpenModal,
              }}
            />
          ) : (
            <div className="space-y-4">
              {mealLogs.map((log, logIndex) => {
                const mealMacros = getMealTotalMacros(log.items);
                return (
                  <Card key={log.id} className="overflow-hidden">
                    <div className="border-b border-neutral-100 bg-neutral-50 px-6 py-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          Meal {logIndex + 1}
                        </h3>
                        <div className="flex items-center gap-4 text-xs text-neutral-500">
                          <span>{Math.round(mealMacros.calories)} kcal</span>
                          <span>P {Math.round(mealMacros.protein)}g</span>
                          <span>C {Math.round(mealMacros.carbs)}g</span>
                          <span>F {Math.round(mealMacros.fat)}g</span>
                        </div>
                      </div>
                    </div>
                    <ul className="divide-y divide-neutral-100">
                      {log.items.map((item, itemIndex) => {
                        const itemMacros = getMealItemMacros(item);
                        return (
                          <li
                            key={`${log.id}-${itemIndex}`}
                            className="flex items-center justify-between px-6 py-3"
                          >
                            <div>
                              <p className="text-sm font-medium text-neutral-900">
                                {itemMacros.name}
                              </p>
                              <p className="text-xs text-neutral-500">
                                Qty: {item.qty}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-neutral-700">
                              {Math.round(itemMacros.calories)} kcal
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        title="Add Meal"
      >
        <div className="space-y-4">
          <FoodSearch onSelect={handleFoodSelect} />

          {pendingItems.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-neutral-700">
                Items to add ({pendingItems.length})
              </h4>
              <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
                {pendingItems.map((item, index) => {
                  const food = foodMap.get(item.foodId);
                  return (
                    <li
                      key={`pending-${index}`}
                      className="flex items-center justify-between px-4 py-2"
                    >
                      <div>
                        <p className="text-sm text-neutral-900">
                          {food?.name ?? item.foodId}
                        </p>
                        <p className="text-xs text-neutral-500">
                          Qty: {item.qty}
                          {food && (
                            <> · {Math.round(food.kcal * item.qty)} kcal</>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePendingItem(index)}
                        className="rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-error focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
                        aria-label={`Remove ${food?.name ?? "item"}`}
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
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {createMealLog.isError && (
            <div className="text-sm text-error" role="alert">
              Failed to save meal. Please try again.
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-neutral-100 pt-4">
            <Button variant="ghost" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveMeal}
              disabled={pendingItems.length === 0}
              loading={createMealLog.isPending}
            >
              Save Meal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NutritionPage;
