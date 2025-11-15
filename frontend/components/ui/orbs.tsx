'use client';

export function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Large Blue Orb - Top Left */}
      <div 
        className="absolute -top-40 -left-40 w-[400px] h-[400px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.08)',
          filter: 'blur(60px)',
          boxShadow: '0 0 100px rgba(5, 56, 175, 0.3)',
          animationDelay: '0s',
          animationDuration: '20s'
        }}
      />
      
      {/* Medium Blue Orb - Top Right */}
      <div 
        className="absolute -top-20 right-20 w-[350px] h-[350px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.07)',
          filter: 'blur(50px)',
          boxShadow: '0 0 80px rgba(5, 56, 175, 0.25)',
          animationDelay: '3s',
          animationDuration: '25s'
        }}
      />
      
      {/* Large Blue Orb - Middle Left */}
      <div 
        className="absolute top-1/3 -left-32 w-[450px] h-[450px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.06)',
          filter: 'blur(70px)',
          boxShadow: '0 0 90px rgba(5, 56, 175, 0.2)',
          animationDelay: '5s',
          animationDuration: '30s'
        }}
      />
      
      {/* Medium Blue Orb - Middle Right */}
      <div 
        className="absolute top-1/2 -right-32 w-[380px] h-[380px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.08)',
          filter: 'blur(55px)',
          boxShadow: '0 0 85px rgba(5, 56, 175, 0.28)',
          animationDelay: '7s',
          animationDuration: '22s'
        }}
      />
      
      {/* Small Blue Orb - Center */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.06)',
          filter: 'blur(45px)',
          boxShadow: '0 0 70px rgba(5, 56, 175, 0.22)',
          animationDelay: '2s',
          animationDuration: '18s'
        }}
      />
      
      {/* Large Blue Orb - Bottom Left */}
      <div 
        className="absolute bottom-20 -left-40 w-[420px] h-[420px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.07)',
          filter: 'blur(65px)',
          boxShadow: '0 0 95px rgba(5, 56, 175, 0.26)',
          animationDelay: '4s',
          animationDuration: '28s'
        }}
      />
      
      {/* Medium Blue Orb - Bottom Right */}
      <div 
        className="absolute -bottom-32 right-40 w-[400px] h-[400px] rounded-full animate-float"
        style={{
          backgroundColor: 'rgba(5, 56, 175, 0.08)',
          filter: 'blur(60px)',
          boxShadow: '0 0 100px rgba(5, 56, 175, 0.3)',
          animationDelay: '6s',
          animationDuration: '24s'
        }}
      />
    </div>
  );
}
