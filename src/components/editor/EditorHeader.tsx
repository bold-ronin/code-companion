import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Code2, ArrowLeft, User, LogOut, Save, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  display_name: string | null;
  email: string | null;
}

interface EditorHeaderProps {
  onSave?: () => void;
  onLoadSaved?: () => void;
  canSave?: boolean;
}

export const EditorHeader = ({ onSave, onLoadSaved, canSave }: EditorHeaderProps) => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) {
      supabase
        .from("profiles")
        .select("display_name, email")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) setProfile(data);
        });
    }
  }, [user]);

  return (
    <header className="h-14 border-b border-border bg-background/80 backdrop-blur-xl flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center group-hover:scale-110 transition-transform">
            <Code2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">NovaAI</span>
        </Link>
        <div className="h-6 w-px bg-border" />
        <span className="text-sm text-muted-foreground">Code Editor</span>
      </div>
      
      <div className="flex items-center gap-2">
        {user && (
          <>
            <Button variant="ghost" size="sm" onClick={onLoadSaved}>
              <FolderOpen className="w-4 h-4 mr-2" />
              My Code
            </Button>
            <Button variant="ghost" size="sm" onClick={onSave} disabled={!canSave}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </>
        )}

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="gap-2">
                <User className="w-4 h-4" />
                {profile?.display_name || user.email?.split("@")[0]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem disabled className="text-muted-foreground">
                {user.email}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link to="/auth">
            <Button variant="default" size="sm">
              Sign In
            </Button>
          </Link>
        )}

        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
        </Link>
      </div>
    </header>
  );
};
