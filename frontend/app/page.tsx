import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icons } from '@/components/ui/icons';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-black text-white overflow-hidden pt-24">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-6 pt-16 pb-0 text-center min-h-[90vh] bg-gradient-to-b from-black via-purple-950/20 to-black">
        {/* Background Effects */}
        <div className="absolute inset-0 gradient-radial opacity-50" />
        
        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto space-y-8 mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-purple-300 mb-4">
            <Icons.Sparkles className="w-4 h-4" />
            <span>Built on Cardano Blockchain</span>
          </div>
          
          <h1 className="font-display text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter">
            <span className="bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent">
              CardanoPay
            </span>
          </h1>
          
          <p className="font-display text-2xl md:text-3xl text-purple-200 font-semibold tracking-tight">
            Enterprise Payroll & Remittance on Cardano
          </p>
          
          <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Decentralized payroll, batch payments, and multi-signature treasury management
            powered by Cardano blockchain technology
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link href="/dashboard">
              <Button 
                size="lg" 
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg glow group hover:scale-105 transition-all"
              >
                <span>Get Started</span>
                <Icons.ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="http://localhost:3001/api/docs" target="_blank" rel="noopener noreferrer">
              <Button 
                size="lg" 
                variant="outline" 
                className="glass border-purple-500/50 hover:border-purple-500 text-purple-200 px-8 py-6 text-lg hover:scale-105 transition-all"
              >
                API Documentation
              </Button>
            </a>
          </div>
        </div>

        {/* Dotted Wave Effect */}
        <div className="absolute bottom-0 left-0 right-0 h-64 overflow-hidden z-10">
          <svg className="w-full h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dotGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#c084fc" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            {Array.from({ length: 80 }).map((_, i) => {
              const x = (i % 40) * 30;
              const row = Math.floor(i / 40);
              const y = 100 + row * 40 + Math.sin(i * 0.3) * 30;
              const opacity = 0.3 + Math.random() * 0.4;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="2"
                  fill="url(#dotGradient)"
                  opacity={opacity}
                />
              );
            })}
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative px-6 py-24 bg-gradient-to-b from-black via-purple-950/10 to-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
                Powerful Features
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Everything you need for blockchain-based payment management
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Send className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Payments</h3>
              <p className="text-gray-400 leading-relaxed">
                Send individual payments in ADA or stablecoins with low fees and fast confirmation times
              </p>
            </Card>
            
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Users className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Payroll</h3>
              <p className="text-gray-400 leading-relaxed">
                Batch payroll distribution with recurring schedules and CSV import support for teams
              </p>
            </Card>
            
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Treasury className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Treasury</h3>
              <p className="text-gray-400 leading-relaxed">
                Multi-signature treasury management with proposal workflows and spending limits
              </p>
            </Card>
            
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Lock className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Escrow</h3>
              <p className="text-gray-400 leading-relaxed">
                Time-locked payments with multi-party approval and automatic release mechanisms
              </p>
            </Card>
            
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Bell className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Webhooks</h3>
              <p className="text-gray-400 leading-relaxed">
                Real-time notifications for transaction updates and status changes via webhooks
              </p>
            </Card>
            
            <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
              <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Icons.Chart className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-3 text-white tracking-tight">Analytics</h3>
              <p className="text-gray-400 leading-relaxed">
                Track payments, monitor balances, and export comprehensive transaction history
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative px-6 py-24 text-center">
        <div className="absolute inset-0 gradient-radial-top opacity-30" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
              Ready to get started?
            </span>
          </h2>
          <p className="text-xl text-gray-400">
            Connect your Cardano wallet and start managing payments today
          </p>
          <Link href="/dashboard">
            <Button 
              size="lg" 
              className="bg-purple-600 hover:bg-purple-700 text-white px-10 py-6 text-lg glow animate-glow"
            >
              Launch App
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
