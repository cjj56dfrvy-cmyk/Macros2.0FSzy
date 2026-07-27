import { useState } from "react";
import { Plus, X, Search, Edit2, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { useFoods, Food } from "@/lib/store";
import { cn, parseDecimal } from "@/lib/utils";

export default function FoodsPage() {
  const { foods, addFood, updateFood, deleteFood } = useFoods();
  const [search, setSearch] = useState("");
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<Food | null>(null);

  const filteredFoods = foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  const handleOpenForm = (food?: Food) => {
    setEditingFood(food || null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setTimeout(() => setEditingFood(null), 300); // clear after animation
  };

  return (
    <div className="flex flex-col min-h-full pb-20 pt-safe px-4 pt-6 animate-in fade-in duration-300">
      <header className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-muted-foreground font-medium text-sm tracking-wide uppercase mb-1">
            Library
          </h2>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Foods</h1>
        </div>
        <button 
          onClick={() => handleOpenForm()}
          className="bg-primary/10 text-primary w-10 h-10 rounded-full flex items-center justify-center hover:bg-primary/20 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="bg-secondary rounded-xl flex items-center px-3 py-2.5 text-foreground focus-within:ring-2 focus-within:ring-primary/20 transition-all mb-6">
        <Search className="w-5 h-5 text-muted-foreground mr-2" />
        <input 
          type="text" 
          placeholder="Search foods..." 
          className="bg-transparent border-none outline-none flex-1 font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex-1">
        {filteredFoods.length === 0 ? (
          <div className="text-center py-16 px-4 bg-secondary/30 rounded-[24px] border border-dashed border-border text-muted-foreground text-sm">
            {foods.length === 0 ? (
              <>Your food library is empty.<br/>Add foods to quickly log them.</>
            ) : (
              "No foods match your search."
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredFoods.map(food => (
              <div 
                key={food.id}
                className="bg-card p-4 rounded-[20px] shadow-2xs border border-card-border flex flex-col gap-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-foreground text-lg">{food.name}</div>
                    <div className="text-xs font-medium text-muted-foreground bg-secondary inline-block px-2 py-0.5 rounded-md mt-1">
                      {food.servingLabel}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenForm(food)}
                      className="p-2 text-muted-foreground hover:text-primary active:bg-secondary rounded-full transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        if (window.confirm("Delete this food? It won't affect past logs.")) {
                          deleteFood(food.id);
                        }
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive active:bg-secondary rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm flex-1 text-center">
                    {food.calories} kcal
                  </div>
                  <div className="bg-secondary text-foreground font-medium px-2 py-1.5 rounded-lg text-xs flex-1 text-center flex flex-col">
                    <span className="text-[9px] text-muted-foreground uppercase leading-none">Pro</span>
                    <span>{food.protein}g</span>
                  </div>
                  <div className="bg-secondary text-foreground font-medium px-2 py-1.5 rounded-lg text-xs flex-1 text-center flex flex-col">
                    <span className="text-[9px] text-muted-foreground uppercase leading-none">Carb</span>
                    <span>{food.carbs}g</span>
                  </div>
                  <div className="bg-secondary text-foreground font-medium px-2 py-1.5 rounded-lg text-xs flex-1 text-center flex flex-col">
                    <span className="text-[9px] text-muted-foreground uppercase leading-none">Fat</span>
                    <span>{food.fat}g</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog.Root open={isFormOpen} onOpenChange={(open) => !open && handleCloseForm()}>
        <AnimatePresence>
          {isFormOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" 
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="fixed inset-x-0 bottom-0 z-50 bg-background rounded-t-[32px] max-h-[90vh] flex flex-col shadow-2xl max-w-[430px] mx-auto overflow-hidden"
                >
                  <FoodForm 
                    initialData={editingFood} 
                    onSave={(data) => {
                      if (editingFood) {
                        updateFood(editingFood.id, data);
                      } else {
                        addFood(data);
                      }
                      handleCloseForm();
                    }}
                    onClose={handleCloseForm}
                  />
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

    </div>
  );
}

function FoodForm({ initialData, onSave, onClose }: { initialData: Food | null, onSave: (d: any) => void, onClose: () => void }) {
  const [name, setName] = useState(initialData?.name || "");
  const [servingLabel, setServingLabel] = useState(initialData?.servingLabel || "");
  const [calories, setCalories] = useState(initialData?.calories.toString() || "");
  const [protein, setProtein] = useState(initialData?.protein.toString() || "");
  const [carbs, setCarbs] = useState(initialData?.carbs.toString() || "");
  const [fat, setFat] = useState(initialData?.fat.toString() || "");

  const isValid = name.trim() && servingLabel.trim() && calories !== "" && protein !== "" && carbs !== "" && fat !== "";

  // Allow digits with optional single comma or period
  const handleNumeric = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (/^[0-9]*[.,]?[0-9]*$/.test(v)) setter(v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({
      name: name.trim(),
      servingLabel: servingLabel.trim(),
      calories: parseDecimal(calories),
      protein: parseDecimal(protein),
      carbs: parseDecimal(carbs),
      fat: parseDecimal(fat),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full bg-background pt-4 pb-safe">
      <div className="px-4 flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">{initialData ? "Edit Food" : "New Food"}</h2>
        <button type="button" onClick={onClose} className="p-2 -mr-2 bg-secondary rounded-full">
          <X className="w-5 h-5 text-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-muted-foreground ml-1">Name</label>
          <input 
            type="text" 
            placeholder="e.g. Chicken Breast" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-secondary text-foreground px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
            required
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-muted-foreground ml-1">Serving Size Label</label>
          <input 
            type="text" 
            placeholder="e.g. 100g, 1 scoop" 
            value={servingLabel}
            onChange={(e) => setServingLabel(e.target.value)}
            className="w-full bg-secondary text-foreground px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-muted-foreground ml-1">Calories</label>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={calories}
            onChange={handleNumeric(setCalories)}
            onFocus={(e) => e.target.select()}
            className="w-full bg-secondary text-foreground px-4 py-3.5 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-lg"
            required
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Protein (g)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={protein}
              onChange={handleNumeric(setProtein)}
              onFocus={(e) => e.target.select()}
              className="w-full bg-secondary text-foreground px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium text-center"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Carbs (g)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={carbs}
              onChange={handleNumeric(setCarbs)}
              onFocus={(e) => e.target.select()}
              className="w-full bg-secondary text-foreground px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium text-center"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Fat (g)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={fat}
              onChange={handleNumeric(setFat)}
              onFocus={(e) => e.target.select()}
              className="w-full bg-secondary text-foreground px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium text-center"
              required
            />
          </div>
        </div>
      </div>

      <div className="px-4 mt-auto mb-4">
        <button
          type="submit"
          disabled={!isValid}
          className="w-full bg-primary text-primary-foreground font-bold text-lg py-4 rounded-[20px] shadow-sm disabled:opacity-50 transition-all active:scale-[0.98]"
        >
          Save Food
        </button>
      </div>
    </form>
  );
}
