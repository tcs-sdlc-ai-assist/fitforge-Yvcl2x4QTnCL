import { useState } from "react";
import { useFoods } from "@/api/hooks";
import { SearchBar, LoadingSpinner, EmptyState, Button } from "@/components/ui";
import type { Food } from "@/types";

interface FoodSearchProps {
  onSelect: (foodId: string, qty: number) => void;
}

export const FoodSearch: React.FC<FoodSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState<number>(1);

  const { data: foods, isLoading, isError } = useFoods(query);

  const handleFoodClick = (food: Food) => {
    setSelectedFood(food);
    setQuantity(1);
  };

  const handleAdd = () => {
    if (!selectedFood) return;
    onSelect(selectedFood.id, quantity);
    setSelectedFood(null);
    setQuantity(1);
    setQuery("");
  };

  const handleCancel = () => {
    setSelectedFood(null);
    setQuantity(1);
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val > 0) {
      setQuantity(val);
    }
  };

  if (selectedFood) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-primary-200 bg-primary-50 p-4">
          <p className="text-sm font-semibold text-neutral-900">
            {selectedFood.name}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {selectedFood.kcal} kcal · {selectedFood.protein}g protein ·{" "}
            {selectedFood.carbs}g carbs · {selectedFood.fat}g fat per{" "}
            {selectedFood.serving}
          </p>
        </div>

        <div>
          <label
            htmlFor="food-quantity"
            className="block text-sm font-medium text-neutral-700"
          >
            Quantity (servings)
            <span className="ml-1 text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="food-quantity"
            type="number"
            min={0.1}
            step={0.5}
            value={quantity}
            onChange={handleQuantityChange}
            aria-required="true"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={handleAdd}>
            Add
          </Button>
          <Button variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search foods..."
        debounceMs={300}
      />

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="md" />
        </div>
      )}

      {isError && (
        <div className="py-4 text-center text-sm text-error" role="alert">
          Failed to search foods. Please try again.
        </div>
      )}

      {!isLoading && !isError && query.length > 0 && foods && foods.length === 0 && (
        <EmptyState
          title="No foods found"
          description={`No results for "${query}". Try a different search term.`}
        />
      )}

      {!isLoading && !isError && query.length === 0 && (
        <p className="py-4 text-center text-sm text-neutral-400">
          Start typing to search for foods
        </p>
      )}

      {!isLoading && foods && foods.length > 0 && (
        <ul className="max-h-64 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-200">
          {foods.map((food: Food) => (
            <li key={food.id}>
              <button
                type="button"
                onClick={() => handleFoodClick(food)}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-primary-50 focus:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              >
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {food.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {food.serving}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-neutral-600">
                  <span className="font-semibold text-neutral-900">
                    {food.kcal} kcal
                  </span>
                  <span>P {food.protein}g</span>
                  <span>C {food.carbs}g</span>
                  <span>F {food.fat}g</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
