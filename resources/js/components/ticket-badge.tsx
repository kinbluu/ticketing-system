import { cn } from '@/lib/utils';
import type { SlaLevel, TicketTone } from '@/types/tickets';

const tones: Record<TicketTone, string> = {
    info: 'bg-info-bg text-info',
    success: 'bg-success-bg text-success',
    warning: 'bg-warning-bg text-warning',
    danger: 'bg-danger-bg text-danger',
    muted: 'bg-control text-muted-foreground',
};

export function TicketBadge({
    tone,
    className,
    children,
}: {
    tone: TicketTone;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex h-7 items-center justify-center rounded-full px-3 text-xs leading-4 font-medium ring-1 ring-current/20 ring-inset',
                tones[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}

export function statusTone(status: string): TicketTone {
    switch (status.toLowerCase()) {
        case 'in progress':
        case 'dikerjakan':
            return 'info';
        case 'approval':
            return 'warning';
        case 'selesai':
            return 'success';
        default:
            return 'muted';
    }
}

export function priorityTone(priority: string): TicketTone {
    return priority.toLowerCase() === 'tinggi' ? 'warning' : 'muted';
}

export function slaTone(level: SlaLevel): TicketTone {
    if (level === 'overdue') {
        return 'danger';
    }

    return level === 'soon' ? 'warning' : 'muted';
}
