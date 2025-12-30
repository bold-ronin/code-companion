import { Helmet } from "react-helmet";
import { Settings as SettingsIcon, Bell, Shield, Globe, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const Settings = () => {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Settings - NovaAI</title>
        <meta name="description" content="Configure your NovaAI settings and preferences." />
      </Helmet>

      <div className="p-6 lg:p-8 space-y-8 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">Configure your preferences and options</p>
        </div>

        {/* Notifications */}
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifs" className="font-medium">Email notifications</Label>
                <p className="text-sm text-muted-foreground">Receive updates about your account</p>
              </div>
              <Switch id="email-notifs" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="marketing" className="font-medium">Marketing emails</Label>
                <p className="text-sm text-muted-foreground">News and special offers</p>
              </div>
              <Switch id="marketing" />
            </div>
          </div>
        </div>

        {/* Privacy */}
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Privacy</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="analytics" className="font-medium">Usage analytics</Label>
                <p className="text-sm text-muted-foreground">Help improve NovaAI with anonymous data</p>
              </div>
              <Switch id="analytics" defaultChecked />
            </div>
          </div>
        </div>

        {/* Language */}
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-semibold text-lg">Language</h2>
          </div>

          <p className="text-muted-foreground">English (US) - More languages coming soon</p>
        </div>

        {/* Danger Zone */}
        <div className="glass-card rounded-2xl p-6 border-destructive/50">
          <div className="flex items-center gap-3 mb-4">
            <Trash2 className="w-5 h-5 text-destructive" />
            <h2 className="font-semibold text-lg text-destructive">Danger Zone</h2>
          </div>

          <p className="text-sm text-muted-foreground mb-4">
            Once you delete your account, there is no going back. Please be certain.
          </p>

          <Button variant="destructive" size="sm">
            Delete Account
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
