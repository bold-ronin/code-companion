import { Helmet } from "react-helmet";
import { Palette, Sun, Moon, Monitor } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { cn } from "@/lib/utils";

const themes = [
  { id: "system", name: "System", icon: Monitor, description: "Follow system preference" },
  { id: "light", name: "Light", icon: Sun, description: "Light background" },
  { id: "dark", name: "Dark", icon: Moon, description: "Dark background", current: true },
];

const Appearance = () => {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Appearance - NovaAI</title>
        <meta name="description" content="Customize your NovaAI appearance settings." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold mb-2">Appearance</h1>
          <p className="text-muted-foreground">Customize how NovaAI looks for you</p>
        </div>

        {/* Theme Selection */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Palette className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Theme</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                className={cn(
                  "p-4 rounded-xl border-2 text-left transition-all",
                  theme.current
                    ? "border-primary bg-primary/5"
                    : "border-border/50 hover:border-border"
                )}
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                  <theme.icon className={cn("w-5 h-5", theme.current ? "text-primary" : "text-muted-foreground")} />
                </div>
                <p className="font-medium">{theme.name}</p>
                <p className="text-sm text-muted-foreground">{theme.description}</p>
              </button>
            ))}
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            Note: Theme switching is coming soon. Currently using dark theme.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Appearance;
