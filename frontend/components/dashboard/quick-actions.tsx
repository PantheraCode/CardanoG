'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Icons } from '@/components/ui/icons';

const quickActions = [
  {
    title: 'Send',
    description: 'Make payment',
    icon: Icons.Send,
    href: '/payments' as const,
    color: 'purple',
    gradient: 'from-purple-600 to-purple-700',
    hoverShadow: 'hover:shadow-purple-500/30',
    iconBg: 'bg-purple-600/20',
    iconHoverBg: 'group-hover:bg-purple-600/40',
    textHover: 'group-hover:text-purple-400',
    borderHover: 'hover:border-purple-500/60',
  },
  {
    title: 'Payroll',
    description: 'Batch payments',
    icon: Icons.Users,
    href: '/payroll' as const,
    color: 'blue',
    gradient: 'from-blue-600 to-blue-700',
    hoverShadow: 'hover:shadow-blue-500/30',
    iconBg: 'bg-blue-600/20',
    iconHoverBg: 'group-hover:bg-blue-600/40',
    textHover: 'group-hover:text-blue-400',
    borderHover: 'hover:border-blue-500/60',
  },
  {
    title: 'Treasury',
    description: 'Multi-sig wallet',
    icon: Icons.Treasury,
    href: '/treasury' as const,
    color: 'green',
    gradient: 'from-green-600 to-green-700',
    hoverShadow: 'hover:shadow-green-500/30',
    iconBg: 'bg-green-600/20',
    iconHoverBg: 'group-hover:bg-green-600/40',
    textHover: 'group-hover:text-green-400',
    borderHover: 'hover:border-green-500/60',
  },
  {
    title: 'History',
    description: 'View transactions',
    icon: Icons.History,
    href: '/payments/history' as const,
    color: 'orange',
    gradient: 'from-orange-600 to-orange-700',
    hoverShadow: 'hover:shadow-orange-500/30',
    iconBg: 'bg-orange-600/20',
    iconHoverBg: 'group-hover:bg-orange-600/40',
    textHover: 'group-hover:text-orange-400',
    borderHover: 'hover:border-orange-500/60',
  },
] as const;

export function QuickActions() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">
          Quick Actions
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.title} href={action.href} className="block group">
              <Card
                className={`
                  relative overflow-hidden
                  bg-gray-900/50 backdrop-blur-sm
                  border border-gray-800
                  p-8
                  ${action.borderHover}
                  hover:bg-gray-900/80
                  hover:scale-[1.05]
                  hover:shadow-2xl
                  ${action.hoverShadow}
                  transition-all duration-300
                  cursor-pointer
                  h-full
                `}
              >
                {/* Gradient overlay on hover */}
                <div
                  className={`
                    absolute inset-0 opacity-0 group-hover:opacity-10
                    bg-gradient-to-br ${action.gradient}
                    transition-opacity duration-300
                  `}
                />

                <div className="relative z-10 space-y-4">
                  {/* Icon */}
                  <div
                    className={`
                      w-16 h-16 rounded-2xl
                      ${action.iconBg}
                      ${action.iconHoverBg}
                      flex items-center justify-center
                      group-hover:scale-110
                      group-hover:rotate-3
                      transition-all duration-300
                    `}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Text */}
                  <div className="space-y-1">
                    <h3
                      className={`
                        font-display text-xl font-bold text-white
                        ${action.textHover}
                        transition-colors duration-300
                      `}
                    >
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                      {action.description}
                    </p>
                  </div>

                  {/* Arrow indicator */}
                  <div className="flex items-center gap-2 text-gray-500 group-hover:text-white transition-colors">
                    <span className="text-xs font-medium">Go</span>
                    <Icons.ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
