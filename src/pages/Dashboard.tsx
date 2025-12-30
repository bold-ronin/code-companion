import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Code2, Wand2, Clock, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface Stats {
  savedCodeCount: number;
  recentActivity: { title: string; created_at: string }[];
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ savedCodeCount: 0, recentActivity: [] });

  useEffect(() => {
    if (user) {
      // Fetch saved code count and recent activity
      supabase
        .from("saved_code")
        .select("id, title, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5)
        .then(({ data }) => {
          if (data) {
            setStats({
              savedCodeCount: data.length,
              recentActivity: data,
            });
          }
        });
    }
  }, [user]);

  return (
    <DashboardLayout>
      <Helmet>
        <title>Dashboard - NovaAI</title>
        <meta name="description" content="Your NovaAI dashboard - view your stats, recent activity, and quick actions." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your NovaAI workspace</p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link to="/editor" className="group">
            <div className="glass-card rounded-2xl p-6 hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Wand2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Generate Code</h3>
              <p className="text-sm text-muted-foreground">Start a new AI code generation session</p>
            </div>
          </Link>

          <div className="glass-card rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4">
              <Code2 className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Saved Code</h3>
            <p className="text-3xl font-bold gradient-text">{stats.savedCodeCount}</p>
            <p className="text-sm text-muted-foreground">snippets saved</p>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">This Month</h3>
            <p className="text-3xl font-bold gradient-text">--</p>
            <p className="text-sm text-muted-foreground">generations</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Recent Activity</h2>
          </div>

          {stats.recentActivity.length > 0 ? (
            <div className="space-y-3">
              {stats.recentActivity.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Code2 className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium truncate max-w-[200px] sm:max-w-none">{item.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No saved code yet</p>
              <Link to="/editor">
                <Button>Generate your first code</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
