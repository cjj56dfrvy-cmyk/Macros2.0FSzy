import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Trash2, ChevronDown, ChevronUp, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { useHistory, HistoryDay } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function HistoryPage() {
  const { history, deleteDay } = useHistory();
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const sorted = [...history].sort((a, b) => b.archivedAt - a.archivedAt);

  return (
    <div className="flex flex-col min-h-full pb-20 pt-safe px-4 pt-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-1 mb-8">
        <h2 className="text-muted-foreground font-medium text-sm tracking-wide uppercase">
          Past Days
        </h2>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">History</h1>
      </header>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
            <Clock className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm max-w-[220px]">
            No history yet. When you reset a day and choose "Save to History", it will appear here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {sorted.map((day) => (
              <DayCard
                key={day.date}
                day={day}
                isExpanded={expandedDate === day.date}
                onToggle={() => setExpandedDate(expandedDate === day.date ? null : day.date)}
                onDelete={() => setDeleteTarget(day.date)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Delete confirmation */}
      <Dialog.Root open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AnimatePresence>
          {!!deleteTarget && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-x-4 bottom-8 z-50 bg-card rounded-[28px] p-6 shadow-2xl max-w-[390px] mx-auto"
                >
                  <Dialog.Title className="text-xl font-bold mb-1">Delete this day?</Dialog.Title>
                  <Dialog.Description className="text-muted-foreground text-sm mb-6">
                    This will permanently remove it from History.
                  </Dialog.Description>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => { deleteDay(deleteTarget!); setDeleteTarget(null); }}
                      className="w-full bg-destructive/10 text-destructive font-semibold py-3.5 rounded-[16px] active:scale-[0.98] transition-all"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setDeleteTarget(null)}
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

function DayCard({
  day,
  isExpanded,
  onToggle,
  onDelete,
}: {
  day: HistoryDay;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const dateLabel = (() => {
    try { return format(parseISO(day.date), "EEEE, MMMM d"); }
    catch { return day.date; }
  })();

  return (
    <motion.div
      layout
      className="bg-card rounded-[20px] border border-card-border shadow-2xs overflow-hidden"
    >
      {/* Header row — always visible */}
      <button
        className="w-full px-4 pt-4 pb-4 flex items-start justify-between gap-3 text-left active:bg-secondary/40 transition-colors"
        onClick={onToggle}
      >
        <div className="flex-1 min-w-0">
          <div className="font-bold text-foreground text-base leading-tight">{dateLabel}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {day.entries.length} {day.entries.length === 1 ? "item" : "items"}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-extrabold text-primary text-lg leading-tight">{day.totals.calories} kcal</div>
          <div className="text-[10px] text-muted-foreground font-medium mt-0.5 flex gap-1.5 justify-end">
            <span>P:{day.totals.protein}g</span>
            <span>C:{day.totals.carbs}g</span>
            <span>F:{day.totals.fat}g</span>
          </div>
        </div>
        <div className="text-muted-foreground mt-0.5 shrink-0">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expandable entries */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="entries"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-2">
              <div className="h-px bg-border mb-3" />
              <div className="flex flex-col gap-2 mb-4">
                {day.entries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between py-1.5">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-foreground text-sm truncate">{entry.foodName}</div>
                      <div className="text-[11px] text-muted-foreground">{entry.amount} × {entry.servingLabel}</div>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <div className="text-sm font-bold text-primary">{Math.round(entry.calories)} kcal</div>
                      <div className="text-[10px] text-muted-foreground flex gap-1 justify-end">
                        <span>P:{Math.round(entry.protein)}</span>
                        <span>C:{Math.round(entry.carbs)}</span>
                        <span>F:{Math.round(entry.fat)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-destructive text-xs font-medium py-2 transition-colors mb-2"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete this day
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
