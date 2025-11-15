'use client';

import { Icons } from './icons';

export function WalletLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      {/* Animated background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/5 animate-gradient" />
        
        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float-delayed" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-6">
        {/* Animated wallet icon */}
        <div className="relative">
          {/* Outer ring */}
          <div className="absolute inset-0 w-32 h-32 -m-4">
            <div className="w-full h-full rounded-full border-4 border-primary/30 animate-spin-slow" 
                 style={{ borderTopColor: '#0538af' }} />
          </div>
          
          {/* Middle ring */}
          <div className="absolute inset-0 w-28 h-28 -m-2">
            <div className="w-full h-full rounded-full border-4 border-primary/20 animate-spin-reverse" 
                 style={{ borderRightColor: '#0538af' }} />
          </div>
          
          {/* Icon container */}
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 backdrop-blur-xl border border-primary/30 flex items-center justify-center animate-pulse-slow">
            <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
            <Icons.Wallet className="w-12 h-12 text-primary relative z-10 animate-bounce-subtle" />
          </div>
        </div>

        {/* Connecting text */}
        <p className="text-xl text-primary font-medium tracking-wider animate-pulse">
          Authenticating...
        </p>
      </div>
    </div>
  );
}
