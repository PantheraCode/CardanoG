'use client';

export function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Large Purple Orb - Top Left */}
      <div 
        className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-30 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(124, 58, 237, 0.2) 50%, transparent 100%)',
          animationDelay: '0s',
          animationDuration: '20s'
        }}
      />
      
      {/* Medium Purple Orb - Top Right */}
      <div 
        className="absolute -top-20 right-20 w-80 h-80 rounded-full opacity-25 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(147, 51, 234, 0.4) 0%, rgba(126, 34, 206, 0.2) 50%, transparent 100%)',
          animationDelay: '3s',
          animationDuration: '25s'
        }}
      />
      
      {/* Large Purple Orb - Middle Left */}
      <div 
        className="absolute top-1/3 -left-32 w-[500px] h-[500px] rounded-full opacity-20 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, rgba(109, 40, 217, 0.15) 50%, transparent 100%)',
          animationDelay: '5s',
          animationDuration: '30s'
        }}
      />
      
      {/* Medium Purple Orb - Middle Right */}
      <div 
        className="absolute top-1/2 -right-32 w-96 h-96 rounded-full opacity-25 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.35) 0%, rgba(147, 51, 234, 0.2) 50%, transparent 100%)',
          animationDelay: '7s',
          animationDuration: '22s'
        }}
      />
      
      {/* Small Purple Orb - Center */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-20 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.3) 0%, rgba(168, 85, 247, 0.15) 50%, transparent 100%)',
          animationDelay: '2s',
          animationDuration: '18s'
        }}
      />
      
      {/* Large Purple Orb - Bottom Left */}
      <div 
        className="absolute bottom-20 -left-40 w-[450px] h-[450px] rounded-full opacity-25 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(147, 51, 234, 0.35) 0%, rgba(126, 34, 206, 0.2) 50%, transparent 100%)',
          animationDelay: '4s',
          animationDuration: '28s'
        }}
      />
      
      {/* Medium Purple Orb - Bottom Right */}
      <div 
        className="absolute -bottom-32 right-40 w-96 h-96 rounded-full opacity-30 blur-3xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(139, 92, 246, 0.2) 50%, transparent 100%)',
          animationDelay: '6s',
          animationDuration: '24s'
        }}
      />
      
      {/* Small Accent Orb - Top Center */}
      <div 
        className="absolute top-40 left-1/3 w-48 h-48 rounded-full opacity-20 blur-2xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.4) 0%, rgba(168, 85, 247, 0.2) 50%, transparent 100%)',
          animationDelay: '1s',
          animationDuration: '16s'
        }}
      />
      
      {/* Small Accent Orb - Bottom Center */}
      <div 
        className="absolute bottom-40 right-1/3 w-56 h-56 rounded-full opacity-25 blur-2xl animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(147, 51, 234, 0.35) 0%, rgba(126, 34, 206, 0.2) 50%, transparent 100%)',
          animationDelay: '8s',
          animationDuration: '20s'
        }}
      />
    </div>
  );
}
