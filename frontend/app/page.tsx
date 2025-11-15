'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icons } from '@/components/ui/icons';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { Footer } from '@/components/layout/footer';
import { useWalletStore } from '@/stores/wallet-store';

export default function Home() {
  const { isConnected } = useWalletStore();
  
  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground overflow-hidden relative">
      {/* Background Orbs */}
      <BackgroundOrbs />
      
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-6 py-12 text-center min-h-screen">
        
        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto space-y-8">
          {/* Badge */}
          <div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-sm text-primary"
            style={{ animation: 'fadeIn 0.6s ease-out' }}
          >
            <Icons.Sparkles className="w-4 h-4" />
            <span>Powered by Cardano Blockchain</span>
          </div>
          
          {/* Main Heading */}
          <h1 
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight"
            style={{ animation: 'slideUp 0.8s ease-out 0.2s both' }}
          >
            <span className="text-foreground">Enterprise Payroll with</span>
            <br />
            <span className="text-primary">
              Complete Security
            </span>
          </h1>
          
          {/* Subtitle */}
          <p 
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
            style={{ animation: 'slideUp 0.8s ease-out 0.4s both' }}
          >
            Decentralized payroll, batch payments, and multi-signature treasury management
            powered by Cardano blockchain technology
          </p>
          
          {/* CTA Buttons */}
          <div 
            className="flex flex-col sm:flex-row gap-4 justify-center pt-6"
            style={{ animation: 'slideUp 0.8s ease-out 0.6s both' }}
          >
            <Link href="/dashboard">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-base font-semibold rounded-lg glow group hover:scale-105 transition-all flex items-center gap-2"
              >
                {isConnected ? (
                  <>
                    <Icons.Chart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span>Go to Dashboard</span>
                  </>
                ) : (
                  <>
                    <Icons.ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    <span>Get Started</span>
                  </>
                )}
              </Button>
            </Link>
            <a href="http://localhost:3001/api/docs" target="_blank" rel="noopener noreferrer">
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-card border-2 border-border hover:border-primary text-foreground px-8 py-4 text-base font-semibold rounded-lg hover:scale-105 transition-all flex items-center gap-2"
              >
                <span>Learn More</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="text-primary">
                Powerful Features
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Everything you need for blockchain-based payment management
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Send className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Payments</h3>
              <p className="text-muted-foreground leading-relaxed">
                Send individual payments in ADA or stablecoins with low fees and fast confirmation times
              </p>
            </Card>
            
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Users className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Payroll</h3>
              <p className="text-muted-foreground leading-relaxed">
                Batch payroll distribution with recurring schedules and CSV import support for teams
              </p>
            </Card>
            
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Treasury className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Treasury</h3>
              <p className="text-muted-foreground leading-relaxed">
                Multi-signature treasury management with proposal workflows and spending limits
              </p>
            </Card>
            
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Lock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Escrow</h3>
              <p className="text-muted-foreground leading-relaxed">
                Time-locked payments with multi-party approval and automatic release mechanisms
              </p>
            </Card>
            
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Bell className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Webhooks</h3>
              <p className="text-muted-foreground leading-relaxed">
                Real-time notifications for transaction updates and status changes via webhooks
              </p>
            </Card>
            
            <Card className="bg-card border border-border p-8 hover:border-primary/40 hover:bg-primary/5 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Chart className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground tracking-tight">Analytics</h3>
              <p className="text-muted-foreground leading-relaxed">
                Track payments, monitor balances, and export comprehensive transaction history
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                How It Works
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Get started in minutes with our simple three-step process
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative">
              <div className="bg-card border border-primary/20 p-8 rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6 mx-auto">
                  <span className="font-display text-3xl font-bold text-primary">1</span>
                </div>
                <h3 className="font-display text-2xl font-semibold mb-3 text-foreground text-center tracking-tight">
                  Connect Wallet
                </h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Connect your Cardano wallet using CIP-30 standard. Supports Nami, Eternl, Flint, and more.
                </p>
              </div>
              {/* Connector Line */}
              <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            
            <div className="relative">
              <div className="bg-card border border-primary/20 p-8 rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6 mx-auto">
                  <span className="font-display text-3xl font-bold text-primary">2</span>
                </div>
                <h3 className="font-display text-2xl font-semibold mb-3 text-foreground text-center tracking-tight">
                  Setup Payments
                </h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Create payment batches, configure payroll schedules, or set up multi-sig treasury wallets.
                </p>
              </div>
              {/* Connector Line */}
              <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            
            <div className="bg-card border border-primary/20 p-8 rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6 mx-auto">
                <span className="font-display text-3xl font-bold text-primary">3</span>
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-foreground text-center tracking-tight">
                Execute & Track
              </h3>
              <p className="text-muted-foreground text-center leading-relaxed">
                Execute transactions on-chain and track status in real-time with webhook notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                Built For Everyone
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              From startups to enterprises, DAOs to freelancers
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold mb-2 text-foreground tracking-tight">
                    Businesses & Startups
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Automate employee payroll with recurring schedules, batch payments, and CSV imports. 
                    Reduce costs and eliminate intermediaries with blockchain-based payments.
                  </p>
                </div>
              </div>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Treasury className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold mb-2 text-foreground tracking-tight">
                    DAOs & Communities
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Manage treasury funds with multi-signature wallets, proposal workflows, and spending limits. 
                    Ensure transparent and democratic fund management.
                  </p>
                </div>
              </div>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold mb-2 text-foreground tracking-tight">
                    Freelancers & Contractors
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Protect your work with escrow payments that release upon milestone completion. 
                    Time-locked releases and multi-party approval ensure fair transactions.
                  </p>
                </div>
              </div>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Send className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold mb-2 text-foreground tracking-tight">
                    International Remittance
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Send cross-border payments instantly with minimal fees using stablecoins. 
                    No banks, no delays, just fast and affordable global transfers.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Smart Contracts Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                Powered by Smart Contracts
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Built with Aiken on Cardano's Plutus V2 platform
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm mb-4">
                  <Icons.Lock className="w-4 h-4" />
                  <span>Escrow Validator</span>
                </div>
              </div>
              <h3 className="font-display text-xl font-semibold mb-3 text-foreground tracking-tight">
                Secure Escrow
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Time-locked releases</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Multi-signature approval</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Cancellation with refund</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Milestone-based payments</span>
                </li>
              </ul>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm mb-4">
                  <Icons.Users className="w-4 h-4" />
                  <span>Payroll Validator</span>
                </div>
              </div>
              <h3 className="font-display text-xl font-semibold mb-3 text-foreground tracking-tight">
                Batch Payroll
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Batch distribution</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Amount validation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Multi-asset support</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Recurring schedules</span>
                </li>
              </ul>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm mb-4">
                  <Icons.Treasury className="w-4 h-4" />
                  <span>Treasury Validator</span>
                </div>
              </div>
              <h3 className="font-display text-xl font-semibold mb-3 text-foreground tracking-tight">
                Multi-Sig Treasury
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>M-of-N signatures</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Role-based permissions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Proposal workflow</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Spending limits</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                  Security First
                </span>
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Built on Cardano's proven blockchain with enterprise-grade security features
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Icons.Check className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Non-Custodial</h4>
                    <p className="text-muted-foreground">You maintain full control of your funds at all times</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Icons.Check className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Audited Smart Contracts</h4>
                    <p className="text-muted-foreground">Formally verified Plutus V2 validators written in Aiken</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Icons.Check className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Comprehensive Audit Logs</h4>
                    <p className="text-muted-foreground">Every action tracked with timestamps and IP addresses</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Icons.Check className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Multi-Signature Support</h4>
                    <p className="text-muted-foreground">Require multiple approvals for sensitive operations</p>
                  </div>
                </div>
              </div>
            </div>
            
            <Card className="bg-card border border-primary/20 p-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Blockchain</span>
                  <span className="font-semibold text-foreground">Cardano</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Smart Contract Language</span>
                  <span className="font-semibold text-foreground">Aiken</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Plutus Version</span>
                  <span className="font-semibold text-foreground">V2</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Authentication</span>
                  <span className="font-semibold text-foreground">CIP-30</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Database</span>
                  <span className="font-semibold text-foreground">PostgreSQL</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Monitoring</span>
                  <span className="font-semibold text-foreground">Sentry</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Supported Assets Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                Supported Assets
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Pay with ADA or popular Cardano stablecoins
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="bg-card border border-primary/20 p-6 hover:border-primary/40 hover:bg-primary/5 transition-all text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">₳</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">ADA</h3>
              <p className="text-muted-foreground text-sm">Native Cardano token</p>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-6 hover:border-primary/40 hover:bg-primary/5 transition-all text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">$</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">USDC</h3>
              <p className="text-muted-foreground text-sm">USD Coin stablecoin</p>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-6 hover:border-primary/40 hover:bg-primary/5 transition-all text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">Ð</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">DJED</h3>
              <p className="text-muted-foreground text-sm">Algorithmic stablecoin</p>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-6 hover:border-primary/40 hover:bg-primary/5 transition-all text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">i$</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">iUSD</h3>
              <p className="text-muted-foreground text-sm">Indigo stablecoin</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                Developer Friendly
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Integrate CardanoPay into your applications with our REST API
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Code className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold mb-2 text-foreground tracking-tight">
                    REST API
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Complete REST API with OpenAPI documentation for payments, payroll, treasury, and webhooks
                  </p>
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm text-muted-foreground">
                <div className="text-primary">POST /api/payments</div>
                <div className="text-muted-foreground mt-2">{"{"}</div>
                <div className="text-muted-foreground ml-4">"recipient": "addr1...",</div>
                <div className="text-muted-foreground ml-4">"amount": 100,</div>
                <div className="text-muted-foreground ml-4">"asset": "ADA"</div>
                <div className="text-muted-foreground">{"}"}</div>
              </div>
            </Card>
            
            <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Bell className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold mb-2 text-foreground tracking-tight">
                    Webhooks
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Real-time event notifications with automatic retries and HMAC signature verification
                  </p>
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm text-muted-foreground">
                <div className="text-primary">POST https://your-app.com/webhook</div>
                <div className="text-muted-foreground mt-2">{"{"}</div>
                <div className="text-muted-foreground ml-4">"event": "payment.confirmed",</div>
                <div className="text-muted-foreground ml-4">"txHash": "abc123...",</div>
                <div className="text-muted-foreground ml-4">"status": "CONFIRMED"</div>
                <div className="text-muted-foreground">{"}"}</div>
              </div>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <a href="http://localhost:3001/api/docs" target="_blank" rel="noopener noreferrer">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary/50 hover:border-primary text-primary px-8 py-6 text-lg hover:scale-105 transition-all"
              >
                View API Documentation
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative px-6 py-24 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-primary mb-2">3</div>
              <div className="text-muted-foreground">Smart Contracts</div>
            </div>
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-primary mb-2">4</div>
              <div className="text-muted-foreground">Supported Assets</div>
            </div>
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-primary mb-2">100%</div>
              <div className="text-muted-foreground">Non-Custodial</div>
            </div>
            <div className="text-center">
              <div className="font-display text-5xl font-bold text-primary mb-2">24/7</div>
              <div className="text-muted-foreground">Blockchain Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative px-6 py-24 text-center z-10">
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
              Ready to get started?
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            {isConnected 
              ? 'Your wallet is connected. Access your dashboard now'
              : 'Connect your Cardano wallet and start managing payments today'
            }
          </p>
          <Link href="/dashboard">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary text-foreground px-10 py-6 text-lg glow animate-glow group"
            >
              {isConnected ? (
                <>
                  <Icons.Chart className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform inline-block" />
                  Go to Dashboard
                </>
              ) : (
                'Launch App'
              )}
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}
