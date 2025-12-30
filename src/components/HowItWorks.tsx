import { MessageSquare, Sparkles, Rocket } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: MessageSquare,
    title: "Describe Your Idea",
    description: "Simply tell the AI what you want to build. Be as detailed or as vague as you like.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI Generates Code",
    description: "Watch as the AI writes production-ready code, creates components, and sets up your infrastructure.",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Deploy Instantly",
    description: "Your app is ready to go live. Deploy with one click to the cloud of your choice.",
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            From Idea to{" "}
            <span className="gradient-text">Production</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Three simple steps to transform your vision into reality.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection line */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent hidden lg:block" />
          
          <div className="grid md:grid-cols-3 gap-8 lg:gap-16">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                {/* Card */}
                <div className="glass-card rounded-2xl p-8 text-center group hover:-translate-y-2 transition-transform duration-300">
                  {/* Step number */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-background px-4">
                    <span className="text-sm font-mono text-primary">{step.number}</span>
                  </div>
                  
                  {/* Icon */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  
                  <h3 className="text-2xl font-semibold mb-4">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>

                {/* Arrow for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-8 transform -translate-y-1/2 z-10">
                    <div className="w-4 h-4 border-t-2 border-r-2 border-primary rotate-45" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-accent/10 rounded-full blur-[128px] -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[128px] -translate-y-1/2" />
    </section>
  );
};
