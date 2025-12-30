import { Helmet } from "react-helmet";
import { Check, Zap, Crown, Building2 } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    icon: Zap,
    features: [
      "50 credits per month",
      "Basic code generation",
      "Community support",
      "Export code snippets",
    ],
    current: true,
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month",
    description: "For serious developers",
    icon: Crown,
    features: [
      "500 credits per month",
      "Advanced AI models",
      "Priority support",
      "Code history",
      "Custom templates",
    ],
    popular: true,
  },
  {
    name: "Team",
    price: "$49",
    period: "per month",
    description: "For teams and businesses",
    icon: Building2,
    features: [
      "Unlimited credits",
      "Team collaboration",
      "Admin dashboard",
      "API access",
      "Custom integrations",
      "Dedicated support",
    ],
  },
];

const Pricing = () => {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Pricing - NovaAI</title>
        <meta name="description" content="Choose the perfect NovaAI plan for your needs." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Pricing Plans</h1>
          <p className="text-muted-foreground">
            Choose the perfect plan for your development needs
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "glass-card rounded-2xl p-6 relative",
                plan.popular && "border-primary/50 ring-1 ring-primary/20"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4">
                <plan.icon className="w-6 h-6 text-primary" />
              </div>

              <h3 className="font-semibold text-xl mb-1">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">/{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={plan.current ? "outline" : plan.popular ? "default" : "secondary"}
                disabled={plan.current}
              >
                {plan.current ? "Current Plan" : "Upgrade"}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Pricing;
