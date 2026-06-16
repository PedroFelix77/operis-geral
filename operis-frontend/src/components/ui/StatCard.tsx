import { cn } from '@/lib/utils'

interface StatCardProps {
    title: string
    value: string | number
    icon: React.ReactNode
    iconBg?: string
    badge?: string
    badgeColor?: string
    accent?: boolean
}

export function StatCard({
    title, value, icon, iconBg = 'bg-primary/10',
    badge, badgeColor = 'text-primary bg-primary/10', accent = false
}: StatCardProps) {
    return (
        <div className={cn(
            'bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:-translate-y-1 transition-transform duration-200 relative overflow-hidden',
            accent && 'border-l-4 border-l-secondary'
        )}>
            <div className="flex justify-between items-start mb-4">
                <div className={cn('w-12 h-12 rounded-full flex items-center justify-center', iconBg)}>
                    {icon}
                </div>
                {badge && (
                    <span className={cn('text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1', badgeColor)}>
                        {badge}
                    </span>
                )}
            </div>
            <h3 className="font-display text-2xl font-bold text-on-surface">{value}</h3>
            <p className="text-sm text-on-surface-variant mt-1">{title}</p>
        </div>
    )
}
