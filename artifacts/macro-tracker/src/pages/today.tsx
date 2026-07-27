import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Plus, X, Search, Trash2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { useSettings, useFoods, useDailyLog, useHistory, getTodayDateString, Food } from "@/lib/store";
import { cn, parseDecimal } from "@/lib/utils";

export default function TodayPage() {
  const { settings } = useSettings();
  const dateStr = getTodayDateString();
  const { log, addEntry, deleteEntry, clearDay } = useDailyLog(dateStr);
  const { foods } = useFoods();
  const { saveDay } = useHistory();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Totals
  const totalCal = log.reduce((sum, item) => sum + item.calories, 0);
  const totalP = log.reduce((sum, item) => sum + item.protein, 0);
  const totalC = log.reduce((sum, item) => sum + item.carbs, 0);
  const totalF = log.reduce((sum, item) => sum + item.fat, 0);

  // Status computation
  let statusBadge = "On Track";
  let statusColor = "bg-primary/10 text-primary";
  if (totalCal < settings.calorieMin) {
    statusBadge = "Below Goal";
    statusColor = "bg-yellow-500/10 text-yellow-600 dark:text-yellow-500";
  } else if (totalCal > settings.calorieMax) {
    statusBadge = "Over Goal";
    statusColor = "bg-destructive/10 text-destructive";
  }

  const pStatusBadge = totalP >= settings.proteinMin ? "text-primary" : "text-muted-foreground";

  return (
    <div className="flex flex-col min-h-full pb-20 pt-safe px-4 pt-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-1 mb-8">
        <h2 className="text-muted-foreground font-medium text-sm tracking-wide uppercase">
          {format(new Date(), "EEEE, MMMM d")}
        </h2>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Today</h1>
      </header>

      {/* Main Calorie Card */}
      <div className="bg-card rounded-[24px] p-6 shadow-sm border border-card-border mb-6 flex flex-col items-center justify-center relative overflow-hidden">
        <div className={cn("px-3 py-1 rounded-full text-xs font-semibold mb-4", statusColor)}>
          {statusBadge}
        </div>

        <div className="text-6xl font-extrabold tracking-tighter mb-1 text-foreground">
          {Math.round(totalCal)}
        </div>

        <div className="text-muted-foreground font-medium text-sm">
          / {settings.calorieMin}–{settings.calorieMax} kcal
        </div>

        <div className="absolute bottom-0 left-0 h-1.5 bg-secondary w-full">
          <motion.div
            className={cn("h-full", totalCal > settings.calorieMax ? "bg-destructive" : "bg-primary")}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, (totalCal / settings.calorieMax) * 100)}%` }}
            transition={{ type: "spring", bounce: 0, duration: 0.8 }}
          />
        </div>
      </div>

      {/* Macros Row */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <MacroCard label="Protein" amount={totalP} goal={`${settings.proteinMin}g`} statusColor={pStatusBadge} />
        <MacroCard label="Carbs" amount={totalC} goal="-" />
        <MacroCard label="Fat" amount={totalF} goal="-" />
      </div>

      <button
        onClick={() => setIsAddOpen(true)}
        className="w-full bg-primary text-primary-foreground font-semibold text-lg py-4 rounded-[20px] shadow-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mb-8"
      >
        <Plus className="w-6 h-6" /> Add Food
      </button>

      {/* Log List */}
      <div className="flex-1">
        <h3 className="text-lg font-bold mb-4">Log</h3>
        {log.length === 0 ? (
          <div className="text-center py-10 bg-secondary/50 rounded-[20px] border border-dashed border-border text-muted-foreground text-sm">
            No foods yet today.<br />Add your first meal!
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {log.map(entry => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-card p-4 rounded-[16px] shadow-2xs border border-card-border flex items-center justify-between"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="font-semibold text-foreground truncate">{entry.foodName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {entry.amount} × {entry.servingLabel}
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <div className="font-bold text-primary">{Math.round(entry.calories)} kcal</div>
                    <div className="text-[10px] text-muted-foreground font-medium flex gap-1.5">
                      <span>P:{Math.round(entry.protein)}</span>
                      <span>C:{Math.round(entry.carbs)}</span>
                      <span>F:{Math.round(entry.fat)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteConfirmId(entry.id)}
                    className="ml-4 p-2 text-muted-foreground hover:text-destructive active:bg-secondary rounded-full transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {log.length > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setIsResetOpen(true)}
            className="flex items-center gap-2 text-muted-foreground text-sm font-medium py-3 px-4 rounded-full active:bg-secondary transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset Day
          </button>
        </div>
      )}

      {/* Add Food Modal */}
      <Dialog.Root open={isAddOpen} onOpenChange={setIsAddOpen}>
        <AnimatePresence>
          {isAddOpen && (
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
                  <AddFoodFlow
                    foods={foods}
                    onAdd={(entry) => {
                      addEntry(entry);
                      setIsAddOpen(false);
                    }}
                    onClose={() => setIsAddOpen(false)}
                  />
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Delete Entry Confirmation */}
      <Dialog.Root open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AnimatePresence>
          {!!deleteConfirmId && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-x-4 bottom-8 z-50 bg-card rounded-[28px] p-6 shadow-2xl max-w-[390px] mx-auto"
                >
                  <Dialog.Title className="text-xl font-bold mb-1">Remove entry?</Dialog.Title>
                  <Dialog.Description className="text-muted-foreground text-sm mb-6">
                    This will remove it from today's log.
                  </Dialog.Description>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => { deleteEntry(deleteConfirmId!); setDeleteConfirmId(null); }}
                      className="w-full bg-destructive/10 text-destructive font-semibold py-3.5 rounded-[16px] active:scale-[0.98] transition-all"
                    >
                      Remove
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="w-full text-muted-foreground font-medium py-3 rounded-[16px] active:bg-secondary transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Reset Day Confirmation */}
      <Dialog.Root open={isResetOpen} onOpenChange={setIsResetOpen}>
        <AnimatePresence>
          {isResetOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-x-4 bottom-8 z-50 bg-card rounded-[28px] p-6 shadow-2xl max-w-[390px] mx-auto"
                >
                  <Dialog.Title className="text-xl font-bold mb-1">Reset today?</Dialog.Title>
                  <Dialog.Description className="text-muted-foreground text-sm mb-6">
                    Save today's log to History first, or permanently delete it.
                  </Dialog.Description>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => {
                        saveDay({
                          date: dateStr,
                          archivedAt: Date.now(),
                          entries: log,
                          totals: {
                            calories: Math.round(totalCal),
                            protein: Math.round(totalP),
                            carbs: Math.round(totalC),
                            fat: Math.round(totalF),
                          },
                        });
                        clearDay();
                        setIsResetOpen(false);
                      }}
                      className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-[16px] active:scale-[0.98] transition-all"
                    >
                      Save to History
                    </button>
                    <button
                      onClick={() => { clearDay(); setIsResetOpen(false); }}
                      className="w-full bg-destructive/10 text-destructive font-semibold py-3.5 rounded-[16px] active:scale-[0.98] transition-all"
                    >
                      Just Delete
                    </button>
                    <button
                      onClick={() => setIsResetOpen(false)}
                      className="w-full text-muted-foreground font-medium py-3 rounded-[16px] active:bg-secondary transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  );
}

function MacroCard({ label, amount, goal, statusColor = "text-foreground" }: { label: string; amount: number; goal: string; statusColor?: string }) {
  return (
    <div className="bg-secondary/40 rounded-[16px] p-3 flex flex-col items-center justify-center border border-secondary">
      <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</div>
      <div className={cn("text-xl font-bold mb-0.5", statusColor)}>{Math.round(amount)}g</div>
      {goal !== "-" && <div className="text-[10px] text-muted-foreground font-medium">Min {goal}</div>}
    </div>
  );
}

function AddFoodFlow({ foods, onAdd, onClose }: { foods: Food[]; onAdd: (e: any) => void; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [amountStr, setAmountStr] = useState("1");

  const filteredFoods = useMemo(() => {
    if (!search.trim()) return foods;
    return foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  }, [foods, search]);

  if (selectedFood) {
    const amount = parseDecimal(amountStr);
    const calcCals = selectedFood.calories * amount;
    const calcP = selectedFood.protein * amount;
    const calcC = selectedFood.carbs * amount;
    const calcF = selectedFood.fat * amount;

    return (
      <div className="flex flex-col h-full bg-background pt-4 pb-safe">
        <div className="px-4 flex items-center justify-between mb-4">
          <button onClick={() => setSelectedFood(null)} className="text-primary font-medium p-2 -ml-2">Back</button>
          <div className="font-bold">Amount</div>
          <button onClick={onClose} className="p-2 -mr-2 bg-secondary rounded-full"><X className="w-5 h-5 text-foreground" /></button>
        </div>

        <div className="px-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-foreground mb-1">{selectedFood.name}</h3>
            <div className="text-muted-foreground text-sm">Per serving: {selectedFood.servingLabel}</div>
          </div>

          <div className="flex items-center justify-center gap-3 mb-10 w-full">
            <input
              type="text"
              inputMode="decimal"
              value={amountStr}
              onChange={(e) => {
                const v = e.target.value;
                // Allow digits plus at most one comma or period
                if (/^[0-9]*[.,]?[0-9]*$/.test(v)) setAmountStr(v);
              }}
              onFocus={(e) => e.target.select()}
              className="text-center text-5xl font-bold w-32 bg-transparent border-b-2 border-primary outline-none focus:ring-0 text-foreground p-2"
              autoFocus
            />
            <span className="text-base font-medium text-muted-foreground">servings</span>
          </div>

          <div className="grid grid-cols-4 w-full gap-2 mb-10">
            <div className="text-center bg-secondary/50 rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Cals</div>
              <div className="font-bold text-primary">{Math.round(calcCals)}</div>
            </div>
            <div className="text-center bg-secondary/50 rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Pro</div>
              <div className="font-bold">{calcP.toFixed(1)}g</div>
            </div>
            <div className="text-center bg-secondary/50 rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Carb</div>
              <div className="font-bold">{calcC.toFixed(1)}g</div>
            </div>
            <div className="text-center bg-secondary/50 rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Fat</div>
              <div className="font-bold">{calcF.toFixed(1)}g</div>
            </div>
          </div>

          <button
            onClick={() => {
              if (amount > 0) {
                onAdd({
                  foodId: selectedFood.id,
                  foodName: selectedFood.name,
                  servingLabel: selectedFood.servingLabel,
                  amount,
                  calories: calcCals,
                  protein: calcP,
                  carbs: calcC,
                  fat: calcF,
                });
              }
            }}
            disabled={amount <= 0}
            className="w-full bg-primary text-primary-foreground font-bold text-lg py-4 rounded-[20px] shadow-sm disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            Add to Log
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background pt-4 pb-safe max-h-[80vh]">
      <div className="px-4 flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Select Food</h2>
        <button onClick={onClose} className="p-2 -mr-2 bg-secondary rounded-full">
          <X className="w-5 h-5 text-foreground" />
        </button>
      </div>

      <div className="px-4 mb-4">
        <div className="bg-secondary rounded-xl flex items-center px-3 py-2.5 text-foreground focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <Search className="w-5 h-5 text-muted-foreground mr-2" />
          <input
            type="text"
            placeholder="Search foods..."
            className="bg-transparent border-none outline-none flex-1 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {filteredFoods.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            {foods.length === 0 ? "Your food library is empty." : "No foods found."}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredFoods.map(food => (
              <button
                key={food.id}
                onClick={() => { setSelectedFood(food); setAmountStr("1"); }}
                className="bg-card text-left p-4 rounded-[16px] border border-card-border hover:border-primary/30 active:bg-secondary/50 transition-all shadow-2xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-foreground group-hover:text-primary transition-colors">{food.name}</div>
                  <div className="text-xs text-muted-foreground">{food.servingLabel}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-foreground">{food.calories} kcal</div>
                  <div className="text-[10px] text-muted-foreground font-medium flex gap-1.5">
                    <span>P:{food.protein}</span>
                    <span>C:{food.carbs}</span>
                    <span>F:{food.fat}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
