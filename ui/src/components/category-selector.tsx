import { z } from "zod";
import { Button } from "./ui/button";
import { CATEGORY_SCHEMA } from "@ionajda/inventory-api";

type Category = z.infer<typeof CATEGORY_SCHEMA>;

interface CategorySelectorProps {
  value: { id: number; name: string }[];
  onChange: (categories: { id: number; name: string }[]) => void;
  categories: { id: number; name: string }[];
}

const handleCategoryChange = (
  state: { id: number; name: string }[],
  category: { id: number; name: string }
) => {
  if (category.id === 11) {
    if (!state.some((c) => c.id === 11)) {
      // Deselect all categories when unknown cat. is selected
      return [{ id: 11, name: "Nieznana" }];
    } else {
      // Prevent removing the unknown cat. when clicked on
      return state;
    }
  } else {
    if (state.some((c) => c.id === category.id)) {
      // Deselect the category if it's already selected
      state = state.filter((c) => c.id !== category.id);
      if (state.length === 0) {
        // Prevent removing the unknown cat. when the last category is deselected
        return [{ id: 11, name: "Nieznana" }];
      }
    } else {
      // Append the category if it's not selected, remove the unknown cat. if it's present.
      state = [...state, category].filter((c) => c.id !== 11);
    }
    return state;
  }
};

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  value,
  categories,
  onChange,
}) => {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {categories?.map((category: Category) => (
          <Button
            variant="ghost"
            size="lg"
            key={category.id}
            type="button"
            className={`px-4 py-2 border rounded ${
              value.some((cat) => cat.id === category.id)
                ? "hover:bg-brand bg-brand hover:text-background text-background"
                : "bg-accent"
            }`}
            onClick={() =>
              onChange(
                handleCategoryChange(value, {
                  id: category.id,
                  name: category.name,
                })
              )
            }
          >
            {category.name}
          </Button>
        ))}
      </div>
    </div>
  );
};
