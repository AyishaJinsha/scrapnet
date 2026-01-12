import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/layout/Header';
import { 
  Car, 
  Shield, 
  Clock, 
  DollarSign, 
  CheckCircle2, 
  ArrowRight,
  Building2,
  FileCheck,
  Sparkles,
  Users,
  Leaf,
  Award
} from 'lucide-react';

export default function Landing() {
  const features = [
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: 'AI-Powered Analysis',
      description: 'Get accurate damage assessment and fair pricing using advanced AI technology.',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: 'Government Verified',
      description: 'Complete RTO verification ensures legal compliance and peace of mind.',
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: 'Fast Processing',
      description: 'Streamlined workflow reduces processing time from weeks to days.',
    },
    {
      icon: <DollarSign className="h-6 w-6" />,
      title: 'Best Value',
      description: 'Market-based pricing ensures you get the best value for your vehicle.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Submit Vehicle',
      description: 'Register and submit your vehicle details with photos for evaluation.',
      icon: <Car className="h-8 w-8" />,
    },
    {
      step: '02',
      title: 'AI Assessment',
      description: 'Our AI analyzes your vehicle and provides damage assessment with fair pricing.',
      icon: <Sparkles className="h-8 w-8" />,
    },
    {
      step: '03',
      title: 'RTO Verification',
      description: 'Authorized RTO officers verify ownership and approve the scrapping process.',
      icon: <FileCheck className="h-8 w-8" />,
    },
    {
      step: '04',
      title: 'Get Certificate',
      description: 'Receive your official scrap certificate and payment upon completion.',
      icon: <Award className="h-8 w-8" />,
    },
  ];

  const stats = [
    { value: '50,000+', label: 'Vehicles Processed' },
    { value: '₹200Cr+', label: 'Value Returned' },
    { value: '99.9%', label: 'Customer Satisfaction' },
    { value: '15 Days', label: 'Average Processing' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-5" />
        <div className="container relative py-20 md:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm">
              <Leaf className="h-4 w-4 text-secondary" />
              <span>Eco-friendly vehicle disposal</span>
            </div>
            <h1 className="mb-6 font-display text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              Smart Vehicle
              <span className="block text-primary">Scrapping Solution</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground md:text-xl">
              Transform your end-of-life vehicle into value. AI-powered assessment, 
              government-verified process, and instant digital certificates.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" className="gap-2" asChild>
                <Link to="/auth?tab=signup">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/auth">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y bg-muted/30">
        <div className="container py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl font-bold text-primary md:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl">
            Why Choose ScrapNet?
          </h2>
          <p className="text-lg text-muted-foreground">
            The most trusted platform for vehicle scrapping in India
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="group border-2 transition-all hover:border-primary/30 hover:shadow-elevated">
              <CardContent className="p-6">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {feature.icon}
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t bg-muted/30 py-20 md:py-28">
        <div className="container">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple 4-step process to scrap your vehicle legally and profitably
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.step} className="relative">
                {index < steps.length - 1 && (
                  <div className="absolute left-1/2 top-12 hidden h-0.5 w-full bg-border lg:block" />
                )}
                <div className="relative flex flex-col items-center text-center">
                  <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-card shadow-card">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full gradient-primary text-primary-foreground">
                      {step.icon}
                    </div>
                  </div>
                  <div className="mb-2 text-xs font-semibold text-primary">STEP {step.step}</div>
                  <h3 className="mb-2 font-display text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl">
            For Every Stakeholder
          </h2>
          <p className="text-lg text-muted-foreground">
            Designed for vehicle owners, authorized dealers, and government officers
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <Card className="overflow-hidden border-2">
            <div className="h-2 gradient-primary" />
            <CardContent className="p-6">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold">Vehicle Owners</h3>
              <p className="mb-4 text-muted-foreground">
                Submit vehicles for scrapping, track progress, and receive digital certificates.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Easy vehicle submission
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Real-time tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Digital certificates
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2">
            <div className="h-2 gradient-secondary" />
            <CardContent className="p-6">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold">Scrap Dealers</h3>
              <p className="mb-4 text-muted-foreground">
                Manage vehicle assessments, AI analysis, and coordinate with RTO.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  AI damage detection
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Price prediction
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  RTO coordination
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2">
            <div className="h-2 gradient-accent" />
            <CardContent className="p-6">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold">RTO Officers</h3>
              <p className="mb-4 text-muted-foreground">
                Verify vehicle ownership, approve de-registration, and issue certificates.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Ownership verification
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Digital approvals
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Audit trail
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t">
        <div className="container py-20">
          <div className="mx-auto max-w-3xl rounded-2xl gradient-primary p-8 text-center text-primary-foreground md:p-12">
            <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl">
              Ready to Scrap Your Vehicle?
            </h2>
            <p className="mx-auto mb-8 max-w-xl opacity-90">
              Join thousands of vehicle owners who have safely and legally scrapped their vehicles with ScrapNet.
            </p>
            <Button size="lg" variant="secondary" className="gap-2" asChild>
              <Link to="/auth?tab=signup">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container py-12">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                <Car className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">ScrapNet</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 ScrapNet. All rights reserved. Government of India Initiative.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
