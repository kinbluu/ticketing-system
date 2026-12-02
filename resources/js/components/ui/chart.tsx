import { Chart } from '@tanstack/charts/react';
import type { ChartDefinition } from '@tanstack/charts/react';

import { cn } from '@/lib/utils';

type ChartSurfaceProps = {
    definition: ChartDefinition;
    ariaLabel: string;
    height?: number;
    initialWidth?: number;
    className?: string;
};

export function ChartSurface({
    definition,
    ariaLabel,
    height = 240,
    initialWidth = 688,
    className,
}: ChartSurfaceProps) {
    return (
        <Chart
            definition={definition}
            ariaLabel={ariaLabel}
            height={height}
            initialWidth={initialWidth}
            className={cn('helpdesk-chart w-full', className)}
        />
    );
}
