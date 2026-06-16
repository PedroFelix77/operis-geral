import { cn } from '@/lib/utils'

export type BadgeVariant = 'compliant' | 'critical' | 'warning' | 'info' | 'neutral' | 'pending'

const variants: Record<BadgeVariant, string> = {
    compliant: 'bg-primary/10 text-primary',
    critical: 'bg-error-container text-on-error-container',
    warning: 'bg-secondary-container/40 text-secondary',
    info: 'bg-tertiary/10 text-tertiary',
    neutral: 'bg-surface-container-low text-on-surface-variant',
    pending: 'bg-tertiary-container/15 text-tertiary-container',
}

interface BadgeProps {
    label: string
    variant: BadgeVariant
    className?: string
}

export function Badge({ label, variant, className }: BadgeProps) {
    return (
        <span className={cn(
            'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold',
            variants[variant],
            className
        )}>
            {label}
        </span>
    )
}
