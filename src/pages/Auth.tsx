import { useState } from "react";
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
import { Code2, ArrowLeft, Loader2, Mail } from "lucide-react";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type EmailFormData = z.infer<typeof emailSchema>;

const Auth = () => {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { sendOtp, verifyOtp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const handleSendOtp = async (data: EmailFormData) => {
    setIsLoading(true);
    const { error } = await sendOtp(data.email);
    setIsLoading(false);

    if (error) {
      toast({ title: "Failed to send code", description: error.message, variant: "destructive" });
    } else {
      setEmail(data.email);
      setStep("otp");
      toast({ title: "Code sent!", description: "Check your email for the 6-digit code." });
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast({ title: "Invalid code", description: "Please enter the complete 6-digit code.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    const { error } = await verifyOtp(email, otp);
    setIsLoading(false);

    if (error) {
      toast({ title: "Verification failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Welcome!" });
      navigate("/editor");
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    const { error } = await sendOtp(email);
    setIsLoading(false);

    if (error) {
      toast({ title: "Failed to resend", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Code resent!", description: "Check your email for the new code." });
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In - NovaAI</title>
        <meta name="description" content="Sign in to NovaAI to save and access your generated code." />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[128px]" />

        <div className="relative z-10 w-full max-w-md px-4">
          {/* Back link */}
          {step === "email" ? (
            <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </Link>
          ) : (
            <button
              onClick={() => { setStep("email"); setOtp(""); }}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Change email
            </button>
          )}

          {/* Card */}
          <div className="glass-card rounded-2xl p-8 gradient-border">
            {/* Logo */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Code2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-2xl">NovaAI</span>
            </div>

            {step === "email" ? (
              <>
                {/* Email Step */}
                <h1 className="text-2xl font-bold text-center mb-2">Welcome</h1>
                <p className="text-muted-foreground text-center mb-8">
                  Enter your email to receive a sign-in code
                </p>

                <Form {...emailForm}>
                  <form onSubmit={emailForm.handleSubmit(handleSendOtp)} className="space-y-4">
                    <FormField
                      control={emailForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="you@example.com" type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Mail className="w-4 h-4 mr-2" />}
                      Send Code
                    </Button>
                  </form>
                </Form>
              </>
            ) : (
              <>
                {/* OTP Step */}
                <h1 className="text-2xl font-bold text-center mb-2">Enter Code</h1>
                <p className="text-muted-foreground text-center mb-2">
                  We sent a 6-digit code to
                </p>
                <p className="text-foreground text-center font-medium mb-8">{email}</p>

                <div className="flex flex-col items-center gap-6">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>

                  <Button onClick={handleVerifyOtp} className="w-full" disabled={isLoading || otp.length !== 6}>
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Verify & Sign In
                  </Button>

                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isLoading}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Didn't receive a code? <span className="text-primary">Resend</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Auth;
