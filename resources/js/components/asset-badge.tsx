import type { ReactNode } from 'react';

import { TicketBadge } from '@/components/ticket-badge';
import type { TicketTone } from '@/types/tickets';

const assetTones: Record<string, TicketTone> = {
    active: 'success',
    in_repair: 'warning',
    damaged: 'danger',
    on_loan: 'info',
    written_off: 'muted',
};

export function AssetStatusBadge({
    value,
    children,
}: {
    value: string;
    children: ReactNode;
}) {
    return (
        <TicketBadge tone={assetTones[value] ?? 'muted'}>
            {children}
        </TicketBadge>
    );
}
