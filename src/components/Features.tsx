import { Code, Cpu, Globe, Layers, Lock, Zap } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Generate complete applications in seconds, not hours. Our AI understands context and builds accordingly.",
  },
  {
    icon: Code,
    title: "Clean Code",
    description: "Production-ready code following best practices. No spaghetti code, just clean, maintainable architecture.",
  },
  {
    icon: Globe,
    title: "Full Stack",
    description: "From frontend to backend, databases to APIs. Build complete applications with a single prompt.",
  },
  {
    icon: Layers,
    title: "Any Framework",
    description: "React, Vue, Next.js, Node.js, Python, and more. Work with the tools you love.",
  },
  {
    icon: Lock,
    title: "Secure by Default",
    description: "Built-in security best practices. Authentication, encryption, and vulnerability scanning included.",
  },
  {
    icon: Cpu,
    title: "Smart Context",
    description: "AI that understands your entire codebase. Make changes that fit seamlessly with existing code.",
  },
];

export const Features = () => {
  return (
    <section className="py-32 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Everything You Need to{" "}
            <span className="gradient-text">Ship Faster</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Powerful features designed for developers who want to build without limits.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative glass-card rounded-2xl p-8 hover:bg-card/80 transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Gradient border on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 gradient-border" />
              
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
