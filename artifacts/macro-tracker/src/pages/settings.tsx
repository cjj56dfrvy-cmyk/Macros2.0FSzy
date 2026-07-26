import { useState, useEffect } from "react";
import { useSettings } from "@/lib/store";

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings();
  
  // Local state to allow smooth typing, flush to context on blur
  const [calMin, setCalMin] = useState(settings.calorieMin.toString());
  const [calMax, setCalMax] = useState(settings.calorieMax.toString());
  const [proMin, setProMin] = useState(settings.proteinMin.toString());
  const [proMax, setProMax] = useState(settings.proteinMax.toString());

  // Keep local state synced if settings change externally
  useEffect(() => {
    setCalMin(settings.calorieMin.toString());
    setCalMax(settings.calorieMax.toString());
    setProMin(settings.proteinMin.toString());
    setProMax(settings.proteinMax.toString());
  }, [settings]);

  const handleBlur = () => {
    const minC = parseInt(calMin) || 0;
    const maxC = parseInt(calMax) || 0;
    const minP = parseInt(proMin) || 0;
    const maxP = parseInt(proMax) || 0;
    
    // Ensure max is never less than min
    updateSettings({
      calorieMin: Math.min(minC, maxC > 0 ? maxC : minC),
      calorieMax: Math.max(minC, maxC),
      proteinMin: Math.min(minP, maxP > 0 ? maxP : minP),
      proteinMax: Math.max(minP, maxP),
    });
  };

  return (
    <div className="flex flex-col min-h-full pb-20 pt-safe px-4 pt-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-1 mb-8">
        <h2 className="text-muted-foreground font-medium text-sm tracking-wide uppercase">
          Preferences
        </h2>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Goals</h1>
      </header>

      <div className="space-y-6">
        <section className="bg-card rounded-[24px] p-5 shadow-2xs border border-card-border">
          <h3 className="font-bold text-lg mb-4 text-foreground">Daily Calories</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-1.5">
              <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Minimum</label>
              <div className="relative">
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={calMin}
                  onChange={(e) => setCalMin(e.target.value)}
                  onBlur={handleBlur}
                  className="w-full bg-secondary text-foreground pl-4 pr-10 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-semibold"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">kcal</span>
              </div>
            </div>
            <div className="text-muted-foreground font-bold">-</div>
            <div className="flex-1 space-y-1.5">
              <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Maximum</label>
              <div className="relative">
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={calMax}
                  onChange={(e) => setCalMax(e.target.value)}
                  onBlur={handleBlur}
                  className="w-full bg-secondary text-foreground pl-4 pr-10 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-semibold"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">kcal</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-card rounded-[24px] p-5 shadow-2xs border border-card-border">
          <h3 className="font-bold text-lg mb-4 text-foreground">Daily Protein</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-1.5">
              <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Minimum</label>
              <div className="relative">
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={proMin}
                  onChange={(e) => setProMin(e.target.value)}
                  onBlur={handleBlur}
                  className="w-full bg-secondary text-foreground pl-4 pr-8 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-semibold"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">g</span>
              </div>
            </div>
            <div className="text-muted-foreground font-bold">-</div>
            <div className="flex-1 space-y-1.5">
              <label className="text-[11px] uppercase font-bold text-muted-foreground ml-1">Maximum</label>
              <div className="relative">
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={proMax}
                  onChange={(e) => setProMax(e.target.value)}
                  onBlur={handleBlur}
                  className="w-full bg-secondary text-foreground pl-4 pr-8 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 transition-all font-semibold"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">g</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-12 text-center text-xs text-muted-foreground max-w-[250px] mx-auto opacity-60">
        <p>Your data is stored securely on your device.</p>
        <p className="mt-1">No sign-up. No tracking. No ads.</p>
      </div>
    </div>
  );
}
