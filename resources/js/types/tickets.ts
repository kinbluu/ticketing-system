export type TicketTone = 'info' | 'success' | 'warning' | 'danger' | 'muted';

export type SlaLevel = 'overdue' | 'soon' | 'calm';

export type TicketSortColumn =
    | 'code'
    | 'title'
    | 'status'
    | 'priority'
    | 'due_at'
    | 'created_at';

export type TicketRow = {
    code: string;
    title: string;
    type: string;
    team: string | null;
    assignee: string | null;
    status: string;
    priority: string;
    sla: string;
    slaLevel: SlaLevel;
};

export type TicketFilterOption = {
    value: string;
    label: string;
};

export type TicketFilters = {
    search: string;
    status: string;
    priority: string;
    team: string;
    type: string;
};

export type TicketFilterOptions = {
    statuses: string[];
    priorities: TicketFilterOption[];
    teams: TicketFilterOption[];
    types: TicketFilterOption[];
};

export type TicketPagination = {
    from: number;
    to: number;
    total: number;
    previousHref: string | null;
    nextHref: string | null;
};

export type TicketComment = {
    id: number;
    internal: boolean;
    author: string | null;
    time: string | null;
    body: string;
};

export type TicketHistoryEntry = {
    time: string;
    text: string;
    actor: string | null;
};

export type TicketAttachment = {
    id: number;
    name: string;
    size: string;
    url: string;
};

export type TicketRelated = {
    code: string;
    title: string;
    status: string;
    type: string;
};

export type TicketField = {
    key: string;
    label: string;
    inputType: string;
    required: boolean;
    options: string[];
};

export type TicketFieldValue = {
    key: string;
    label: string;
    value: string;
};

export type TicketPermissions = {
    update: boolean;
    delete: boolean;
    assign: boolean;
    internalNote: boolean;
    link: boolean;
    approve: boolean;
    convert: boolean;
};

export type TicketApprovalRow = {
    id: number;
    sequence: number;
    division: string | null;
    approver: string | null;
    status: 'pending' | 'approved' | 'rejected';
    note: string | null;
    decidedAt: string | null;
    active: boolean;
};

export type TicketPurchaseItemRow = {
    id: number;
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
    vendor: string | null;
    notes: string | null;
    assetCode: string | null;
};

export type TicketConvertOptions = {
    categories: TicketFilterOption[];
    locations: TicketFilterOption[];
    holders: TicketFilterOption[];
};

export type TicketDetail = TicketRow & {
    description: string;
    requester: string;
    location: string | null;
    assets: TicketRelatedAsset[];
    assetOptions: TicketFilterOption[];
    approvals: TicketApprovalRow[];
    purchaseItems: TicketPurchaseItemRow[];
    purchaseTotal: number;
    convertOptions: TicketConvertOptions | null;
    teamId: number | null;
    assigneeId: number | null;
    statusId: number;
    dueAt: string | null;
    createdAt: string | null;
    fields: TicketFieldValue[];
    comments: TicketComment[];
    history: TicketHistoryEntry[];
    attachments: TicketAttachment[];
    parent: TicketRelated | null;
    children: TicketRelated[];
    statusOptions: TicketFilterOption[];
    permissions: TicketPermissions;
    teams: TicketFilterOption[];
    assignees: TicketFilterOption[];
};

export type TicketTypeOption = {
    id: number;
    name: string;
    slug: string;
    fields: TicketField[];
};

export type TicketRelatedAsset = {
    code: string;
    name: string;
    category: string;
    location: string | null;
    status: string;
    statusValue: string;
};

export type TicketPriorityOption = TicketFilterOption;

export type PurchaseItemInput = {
    id: string;
    name: string;
    quantity: string;
    unit_price: string;
    vendor: string;
    notes: string;
};

export type PurchaseItemFields = Omit<PurchaseItemInput, 'id'>;

export type PurchaseItemField = keyof PurchaseItemFields;

export type TicketFormData = {
    ticket_type_id: string;
    title: string;
    description: string;
    priority: string;
    due_at: string;
    location_id: string;
    asset_id: string;
    data: Record<string, string>;
    items: PurchaseItemInput[];
    attachments: File[];
};
