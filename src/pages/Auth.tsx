import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Code2, ArrowLeft, Loader2, Mail, Sparkles, Shield, Zap, User } from "lucide-react";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const nameSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
});

type EmailFormData = z.infer<typeof emailSchema>;
type NameFormData = z.infer<typeof nameSchema>;

const Auth = () => {
  const [step, setStep] = useState<"email" | "verify" | "profile">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const { sendOtp, verifyOtp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Countdown timer for resend
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const startCooldown = useCallback(() => {
    setResendCooldown(60);
  }, []);

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const nameForm = useForm<NameFormData>({
    resolver: zodResolver(nameSchema),
    defaultValues: { fullName: "" },
  });

  const handleSendOtp = async (data: EmailFormData) => {
    setIsLoading(true);
    const { error } = await sendOtp(data.email);
    setIsLoading(false);

    if (error) {
      toast({ title: "Failed to send code", description: error.message, variant: "destructive" });
    } else {
      setEmail(data.email);
      setStep("verify");
      startCooldown();
      toast({ 
        title: "Check your email!", 
        description: "We sent you a magic link and a 6-digit code." 
      });
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast({
        title: "Invalid code",
        description: "Please enter the complete 6-digit code.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await verifyOtp(email, otp);

    if (error) {
      setIsLoading(false);
      toast({ title: "Verification failed", description: error.message, variant: "destructive" });
      return;
    }

    // Get the authenticated user (OTP verify can succeed before app state finishes updating)
    const {
      data: { user: currentUser },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !currentUser) {
      setIsLoading(false);
      toast({
        title: "Authentication error",
        description: "Signed in, but could not load your user. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // Check profile by user_id (RLS only allows users to see their own rows)
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    setIsLoading(false);

    if (profileError) {
      toast({ title: "Failed to load profile", description: profileError.message, variant: "destructive" });
      return;
    }

    const emailPrefix = (currentUser.email ?? email).split("@")[0];

    // If profile row is missing (common for older accounts) or display_name isn't set, show profile setup
    if (!profile?.display_name || profile.display_name === emailPrefix) {
      setStep("profile");
    } else {
      toast({ title: "Welcome back!" });
      navigate("/dashboard");
    }
  };

  const handleSaveName = async (data: NameFormData) => {
    setIsLoading(true);

    // Get current user from session since user state might not be updated yet
    const {
      data: { user: currentUser },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !currentUser) {
      setIsLoading(false);
      toast({ title: "Error", description: "Not authenticated. Please try again.", variant: "destructive" });
      return;
    }

    const trimmed = data.fullName.trim();

    // Upsert so it works even if the profile row doesn't exist yet (e.g., older accounts)
    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: currentUser.id,
          email: currentUser.email ?? email,
          display_name: trimmed,
        },
        { onConflict: "user_id" }
      );

    setIsLoading(false);

    if (error) {
      toast({ title: "Failed to save name", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Welcome to NovaAI!" });
      navigate("/dashboard");
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    
    setIsLoading(true);
    const { error } = await sendOtp(email);
    setIsLoading(false);

    if (error) {
      // Check for rate limit error and extract remaining seconds
      const rateLimitMatch = error.message.match(/after (\d+) seconds/);
      if (rateLimitMatch) {
        const remainingSeconds = parseInt(rateLimitMatch[1], 10);
        setResendCooldown(remainingSeconds);
        toast({ title: "Please wait", description: `You can resend in ${remainingSeconds} seconds.`, variant: "destructive" });
      } else {
        toast({ title: "Failed to resend", description: error.message, variant: "destructive" });
      }
    } else {
      startCooldown();
      toast({ title: "Code resent!", description: "Check your email for the new code." });
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In - NovaAI</title>
        <meta name="description" content="Sign in to NovaAI to save and access your generated code." />
      </Helmet>

      <div className="min-h-screen flex bg-background relative overflow-hidden">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary/10 via-background to-accent/5">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          
          <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-12">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
                <Code2 className="w-7 h-7 text-primary-foreground" />
              </div>
              <span className="font-bold text-3xl tracking-tight">NovaAI</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
              Generate code with
              <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                AI precision
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-12 max-w-md">
              Transform your ideas into production-ready code in seconds. 
              Join thousands of developers shipping faster.
            </p>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Lightning Fast</p>
                  <p className="text-sm text-muted-foreground">Generate code in milliseconds</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium">Secure by Default</p>
                  <p className="text-sm text-muted-foreground">Enterprise-grade security</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">AI-Powered</p>
                  <p className="text-sm text-muted-foreground">Cutting-edge language models</p>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-1/4 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-accent/15 rounded-full blur-[80px]" />
        </div>

        {/* Right Side - Auth Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Code2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-2xl">NovaAI</span>
            </div>

            {/* Back link */}
            {step === "email" && (
              <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to home
              </Link>
            )}
            {step === "verify" && (
              <button
                onClick={() => { setStep("email"); setOtp(""); }}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Use different email
              </button>
            )}
            {step === "profile" && (
              <div className="mb-8" /> 
            )}

            {/* Card */}
            <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-background/50">
              {step === "email" && (
                <>
                  <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-7 h-7 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Welcome back</h2>
                    <p className="text-muted-foreground">
                      Enter your email to sign in or create an account
                    </p>
                  </div>

                  <Form {...emailForm}>
                    <form onSubmit={emailForm.handleSubmit(handleSendOtp)} className="space-y-5">
                      <FormField
                        control={emailForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Email address</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="you@example.com" 
                                type="email" 
                                className="h-12 bg-background/50 border-border/50 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full h-12 rounded-xl text-base font-medium bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity" 
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            Continue with Email
                            <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>

                  <p className="text-center text-xs text-muted-foreground mt-6">
                    By continuing, you agree to our Terms of Service and Privacy Policy
                  </p>
                </>
              )}

              {step === "verify" && (
                <>
                  <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                      <Shield className="w-7 h-7 text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Check your inbox</h2>
                    <p className="text-muted-foreground mb-1">
                      We sent a verification to
                    </p>
                    <p className="font-medium text-foreground">{email}</p>
                  </div>

                  {/* Two options */}
                  <div className="space-y-6">
                    {/* Magic Link Option */}
                    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-primary" />
                        </div>
                        <h3 className="font-semibold">Magic Link</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Click the link in your email to sign in instantly — no code needed.
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border/50" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-3 text-muted-foreground">or enter code</span>
                      </div>
                    </div>

                    {/* OTP Option */}
                    <div className="space-y-4">
                      <p className="text-sm text-center text-muted-foreground">
                        Enter the 6-digit code from your email
                      </p>
                      <div className="flex justify-center">
                        <InputOTP
                          maxLength={6}
                          value={otp}
                          onChange={setOtp}
                          className="gap-2"
                        >
                          <InputOTPGroup className="gap-2">
                            <InputOTPSlot index={0} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                            <InputOTPSlot index={1} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                            <InputOTPSlot index={2} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                          </InputOTPGroup>
                          <span className="text-muted-foreground/50">-</span>
                          <InputOTPGroup className="gap-2">
                            <InputOTPSlot index={3} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                            <InputOTPSlot index={4} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                            <InputOTPSlot index={5} className="w-12 h-14 text-lg rounded-xl border-border/50 bg-background/50" />
                          </InputOTPGroup>
                        </InputOTP>
                      </div>

                      <Button 
                        onClick={handleVerifyOtp} 
                        className="w-full h-12 rounded-xl text-base font-medium" 
                        disabled={isLoading || otp.length !== 6}
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          "Verify & Sign In"
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Resend */}
                  <div className="mt-6 text-center">
                    {resendCooldown > 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Resend code in <span className="font-mono font-medium text-foreground">{resendCooldown}s</span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={isLoading}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Didn't receive anything?{" "}
                        <span className="text-primary font-medium hover:underline">Resend</span>
                      </button>
                    )}
                  </div>
                </>
              )}

              {step === "profile" && (
                <>
                  <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                      <User className="w-7 h-7 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Complete your profile</h2>
                    <p className="text-muted-foreground">
                      What should we call you?
                    </p>
                  </div>

                  <Form {...nameForm}>
                    <form onSubmit={nameForm.handleSubmit(handleSaveName)} className="space-y-5">
                      <FormField
                        control={nameForm.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Full name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="John Doe" 
                                type="text" 
                                className="h-12 bg-background/50 border-border/50 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full h-12 rounded-xl text-base font-medium bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity" 
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            Get Started
                            <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Auth;
