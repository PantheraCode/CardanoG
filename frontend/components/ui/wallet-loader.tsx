'use client';

import { Icons } from './icons';

export function WalletLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Animated background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-purple-900/20 animate-gradient" />
        
        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float-delayed" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-6">
        {/* Animated wallet icon */}
        <div className="relative">
          {/* Outer ring */}
          <div className="absolute inset-0 w-32 h-32 -m-4">
            <div className="w-full h-full rounded-full border-4 border-purple-500/30 animate-spin-slow" 
                 style={{ borderTopColor: 'rgb(168 85 247)' }} />
          </div>
          
          {/* Middle ring */}
          <div className="absolute inset-0 w-28 h-28 -m-2">
            <div className="w-full h-full rounded-full border-4 border-purple-400/20 animate-spin-reverse" 
                 style={{ borderRightColor: 'rgb(192 132 252)' }} />
          </div>
          
          {/* Icon container */}
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-purple-600/30 to-purple-500/30 backdrop-blur-xl border border-purple-500/30 flex items-center justify-center animate-pulse-slow">
            <div className="absolute inset-0 rounded-full bg-purple-600/20 animate-ping" />
            <Icons.Wallet className="w-12 h-12 text-purple-400 relative z-10 animate-bounce-subtle" />
          </div>
        </div>

        {/* Connecting text */}
        <p className="text-xl text-purple-300 font-medium tracking-wider animate-pulse">
          Authenticating...
        </p>
      </div>
    </div>
  );
}
