import { useState, useMemo, useRef, useEffect } from "react";
import { format } from "date-fns";
import { Plus, X, Search, Trash2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { useSettings, useFoods, useDailyLog, getTodayDateString, Food } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function TodayPage() {
  const { settings } = useSettings();
  const dateStr = getTodayDateString();
  const { log, addEntry, deleteEntry, clearDay } = useDailyLog(dateStr);
  const { foods } = useFoods();

  const [isAddOpen, setIsAddOpen] = useState(false);

  // Totals
  const totalCal = Math.round(log.reduce((sum, item) => sum + item.calories, 0));
  const totalP = Math.round(log.reduce((sum, item) => sum + item.protein, 0));
  const totalC = Math.round(log.reduce((sum, item) => sum + item.carbs, 0));
  const totalF = Math.round(log.reduce((sum, item) => sum + item.fat, 0));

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
          {totalCal}
        </div>
        
        <div className="text-muted-foreground font-medium text-sm">
          / {settings.calorieMin}–{settings.calorieMax} kcal
        </div>

        {/* Progress Bar background */}
        <div className="absolute bottom-0 left-0 h-1.5 bg-secondary w-full">
          <motion.div 
            className={cn(
              "h-full", 
              totalCal > settings.calorieMax ? "bg-destructive" : "bg-primary"
            )}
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
            No foods yet today.<br/>Add your first meal!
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
                    onClick={() => {
                      if (window.confirm("Remove this entry?")) {
                        deleteEntry(entry.id);
                      }
                    }}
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
            onClick={() => {
              if (window.confirm("Are you sure you want to reset today's log?")) {
                clearDay();
              }
            }}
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
    </div>
  );
}

function MacroCard({ label, amount, goal, statusColor = "text-foreground" }: { label: string, amount: number, goal: string, statusColor?: string }) {
  return (
    <div className="bg-secondary/40 rounded-[16px] p-3 flex flex-col items-center justify-center border border-secondary">
      <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</div>
      <div className={cn("text-xl font-bold mb-0.5", statusColor)}>{amount}g</div>
      {goal !== "-" && <div className="text-[10px] text-muted-foreground font-medium">Min {goal}</div>}
    </div>
  );
}

const ITEM_H = 52;
const VISIBLE = 5;

function DrumPicker({
  items,
  selectedIndex,
  onSelect,
  width = 72,
}: {
  items: string[];
  selectedIndex: number;
  onSelect: (idx: number) => void;
  width?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Track whether a programmatic scroll is in flight so we don't echo it back
  const programmatic = useRef(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scroll to the selected index whenever it changes externally
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    programmatic.current = true;
    el.scrollTo({ top: selectedIndex * ITEM_H, behavior: "smooth" });
    // Clear the flag after the animation settles
    const t = setTimeout(() => { programmatic.current = false; }, 400);
    return () => clearTimeout(t);
  }, [selectedIndex]);

  const handleScroll = () => {
    if (programmatic.current) return;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const idx = Math.round(el.scrollTop / ITEM_H);
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      onSelect(clamped);
    }, 80);
  };

  const containerH = ITEM_H * VISIBLE;

  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ width, height: containerH }}>
      {/* Selection band */}
      <div
        className="absolute inset-x-0 z-0 bg-secondary rounded-xl pointer-events-none"
        style={{ top: ITEM_H * 2, height: ITEM_H }}
      />
      {/* Top fade */}
      <div className="absolute inset-x-0 top-0 z-10 pointer-events-none" style={{ height: ITEM_H * 2, background: "linear-gradient(to bottom, var(--background) 30%, transparent)" }} />
      {/* Bottom fade */}
      <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none" style={{ height: ITEM_H * 2, background: "linear-gradient(to top, var(--background) 30%, transparent)" }} />

      <div
        ref={ref}
        onScroll={handleScroll}
        className="h-full overflow-y-scroll"
        style={{ scrollSnapType: "y mandatory", scrollbarWidth: "none", WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        {/* Top spacer so first item can center */}
        <div style={{ height: ITEM_H * 2 }} />
        {items.map((item, i) => (
          <div
            key={i}
            style={{ height: ITEM_H, scrollSnapAlign: "center" }}
            className="flex items-center justify-center text-3xl font-bold text-foreground cursor-pointer"
            onClick={() => onSelect(i)}
          >
            {item}
          </div>
        ))}
        {/* Bottom spacer */}
        <div style={{ height: ITEM_H * 2 }} />
      </div>
    </div>
  );
}

function AddFoodFlow({ foods, onAdd, onClose }: { foods: Food[], onAdd: (e: any) => void, onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  // wholeIndex = 0..99, decimalIndex = 0..9 (representing 0.0..0.9)
  const [wholeIndex, setWholeIndex] = useState(1);
  const [decimalIndex, setDecimalIndex] = useState(0);

  const wholeItems = useMemo(() => Array.from({ length: 100 }, (_, i) => String(i)), []);
  const decimalItems = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

  const filteredFoods = useMemo(() => {
    if (!search.trim()) return foods;
    return foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  }, [foods, search]);

  if (selectedFood) {
    const amount = wholeIndex + decimalIndex * 0.1;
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
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-foreground mb-1">{selectedFood.name}</h3>
            <div className="text-muted-foreground text-sm">Per serving: {selectedFood.servingLabel}</div>
          </div>

          {/* Drum pickers */}
          <div className="flex items-center justify-center gap-1 mb-2 w-full select-none">
            <DrumPicker items={wholeItems} selectedIndex={wholeIndex} onSelect={setWholeIndex} width={88} />
            <span className="text-4xl font-bold text-foreground pb-0.5">.</span>
            <DrumPicker items={decimalItems} selectedIndex={decimalIndex} onSelect={setDecimalIndex} width={72} />
            <span className="text-base font-medium text-muted-foreground ml-2 self-center">servings</span>
          </div>

          {/* Live macro readout */}
          <div className="grid grid-cols-4 w-full gap-2 mb-8 mt-4">
            <div className="text-center bg-secondary/50 rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Cals</div>
              <div className="font-bold text-primary">{calcCals.toFixed(0)}</div>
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
                onClick={() => setSelectedFood(food)}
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
