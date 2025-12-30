import { Helmet } from "react-helmet";
import { CreditCard, Zap, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const Credits = () => {
  // Placeholder data - would be fetched from backend
  const creditsUsed = 45;
  const totalCredits = 100;
  const percentUsed = (creditsUsed / totalCredits) * 100;

  return (
    <DashboardLayout>
      <Helmet>
        <title>Credits - NovaAI</title>
        <meta name="description" content="Manage your NovaAI credits and usage." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Credits</h1>
          <p className="text-muted-foreground">Monitor your usage and manage credits</p>
        </div>

        {/* Credit Overview */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Credit Balance</h2>
              <p className="text-sm text-muted-foreground">Resets monthly</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-3xl font-bold">{totalCredits - creditsUsed}</span>
              <span className="text-muted-foreground">of {totalCredits} credits</span>
            </div>
            <Progress value={percentUsed} className="h-3" />
          </div>

          <p className="text-sm text-muted-foreground">
            You've used {creditsUsed} credits this month
          </p>
        </div>

        {/* Usage History */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Usage History</h2>
          </div>

          <div className="text-center py-12">
            <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Usage history will appear here</p>
            <Button variant="outline">View detailed usage</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Credits;
