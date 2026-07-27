import { Link, useLocation } from "wouter";
import { CalendarHeart, BookOpen, Settings2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const tabs = [
    { path: "/", label: "Today", icon: CalendarHeart },
    { path: "/foods", label: "Foods", icon: BookOpen },
    { path: "/history", label: "History", icon: Clock },
    { path: "/settings", label: "Settings", icon: Settings2 },
  ];

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-[430px] mx-auto bg-background relative overflow-hidden shadow-2xl sm:border-x sm:border-border">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative pb-safe">
        {children}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="flex items-center justify-around bg-card border-t border-border pt-2 pb-safe px-4 shrink-0 z-50">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          const Icon = tab.icon;
          return (
            <Link 
              key={tab.path} 
              href={tab.path}
              className={cn(
                "flex flex-col items-center gap-1 min-w-[64px] py-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "flex items-center justify-center rounded-2xl w-14 h-8 transition-colors",
                isActive ? "bg-primary/10" : "bg-transparent"
              )}>
                <Icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
