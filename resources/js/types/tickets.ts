export type TicketTone = 'info' | 'success' | 'warning' | 'danger' | 'muted';

export type SlaLevel = 'overdue' | 'soon' | 'calm';

export type TicketRow = {
    code: string;
    title: string;
    type: string;
    team: string;
    assignee: string | null;
    status: string;
    priority: string;
    sla: string;
    slaLevel: SlaLevel;
};

export type TicketFilters = {
    search: string;
    status: string;
    priority: string;
    team: string;
};

export type TicketFilterOptions = {
    statuses: string[];
    priorities: string[];
    teams: string[];
};

export type TicketPagination = {
    from: number;
    to: number;
    total: number;
    previousHref: string | null;
    nextHref: string | null;
};

export type TicketComment = {
    internal: boolean;
    author: string | null;
    time: string | null;
    body: string;
};

export type TicketHistoryEntry = {
    time: string;
    text: string;
};

export type TicketDetail = TicketRow & {
    type: string;
    requester: string;
    comments: TicketComment[];
    history: TicketHistoryEntry[];
    attachments: string[];
    statusOptions: string[];
};
