import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { User, Mail, Camera, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface Profile {
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
}

const Account = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setIsLoading(true);
      supabase
        .from("profiles")
        .select("display_name, email, avatar_url")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setProfile(data);
            setDisplayName(data.display_name || "");
          }
          setIsLoading(false);
        });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    const trimmed = displayName.trim();
    if (trimmed.length === 0) {
      toast({
        title: "Display name required",
        description: "Please enter a display name before saving.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    // Upsert so existing accounts without a profile row can create one
    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: user.id,
          email: user.email ?? profile?.email ?? null,
          display_name: trimmed,
        },
        { onConflict: "user_id" }
      )
      .select("display_name, email, avatar_url")
      .maybeSingle();

    setIsSaving(false);

    if (error) {
      toast({ title: "Failed to save", description: error.message, variant: "destructive" });
      return;
    }

    // Reflect what was actually stored
    if (data) {
      setProfile(data);
      setDisplayName(data.display_name || "");
    } else {
      setProfile((prev) => ({
        display_name: trimmed,
        email: prev?.email ?? user.email ?? null,
        avatar_url: prev?.avatar_url ?? null,
      }));
    }

    toast({ title: "Profile updated!" });
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>Account - NovaAI</title>
        <meta name="description" content="Manage your NovaAI account settings and profile." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold mb-2">Account</h1>
          <p className="text-muted-foreground">Manage your profile and account settings</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Avatar Section */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-semibold text-lg mb-4">Profile Picture</h2>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <Button variant="outline" size="sm" disabled>
                    <Camera className="w-4 h-4 mr-2" />
                    Change photo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">Coming soon</p>
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="glass-card rounded-2xl p-6 space-y-6">
              <h2 className="font-semibold text-lg">Profile Information</h2>

              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="max-w-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="flex items-center gap-2 max-w-md">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{profile?.email || user?.email}</span>
                </div>
                <p className="text-xs text-muted-foreground">Email cannot be changed</p>
              </div>

              <Button onClick={handleSave} disabled={isSaving || displayName === profile?.display_name}>
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Changes
              </Button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Account;
