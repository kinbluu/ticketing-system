import { cn } from '@/lib/utils';

export default function HelpdeskMark({ className }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex size-8 shrink-0 items-center justify-center gap-0.5 rounded-lg bg-primary text-base leading-none text-primary-foreground',
                className,
            )}
        >
            H
            <span className="flex h-3 flex-col justify-between">
                <span className="h-px w-1.5 bg-current" />
                <span className="h-px w-1 bg-current" />
                <span className="h-px w-1.5 bg-current" />
            </span>
        </span>
    );
}
