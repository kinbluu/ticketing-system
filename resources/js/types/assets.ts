export type AssetOption = {
    value: string;
    label: string;
};

export type AssetRow = {
    id: number;
    code: string;
    locationId: number | null;
    name: string;
    category: string;
    location: string | null;
    holder: string | null;
    status: string;
    statusValue: string;
    purchasedAt: string | null;
};

export type AssetFilters = {
    search: string;
    status: string;
    category: string;
    location: string;
};

export type AssetFilterOptions = {
    statuses: AssetOption[];
    categories: AssetOption[];
    locations: AssetOption[];
};

export type AssetPagination = {
    from: number;
    to: number;
    total: number;
    previousHref: string | null;
    nextHref: string | null;
};

export type AssetHistoryEntry = {
    id: number;
    time: string | null;
    actor: string | null;
    ticket: string | null;
    text: string;
};

export type AssetRelatedTicket = {
    code: string;
    title: string;
    type: string;
    status: string;
};

export type AssetDetail = AssetRow & {
    serialNumber: string | null;
    vendor: string | null;
    purchasePrice: number | null;
    warrantyUntil: string | null;
    notes: string | null;
    photoUrl: string | null;
    sourceTicket: { code: string; title: string } | null;
    histories: AssetHistoryEntry[];
    tickets: AssetRelatedTicket[];
};

export type AssetFormOptions = {
    categories: AssetOption[];
    locations: AssetOption[];
    holders: AssetOption[];
    divisions: AssetOption[];
    statuses: AssetOption[];
};

export type AssetEditValues = AssetRow & {
    serialNumber: string | null;
    vendor: string | null;
    purchasePrice: number | null;
    warrantyUntil: string | null;
    notes: string | null;
    photoUrl: string | null;
    categoryId: number;
    locationId: number | null;
    holderUserId: number | null;
    holderDivisionId: number | null;
    purchasedAt: string | null;
};

export type CatalogCategory = {
    id: number;
    name: string;
    assetCount: number;
};

export type CatalogLocation = {
    id: number;
    name: string;
    path: string;
    parentId: number | null;
    assetCount: number;
};
