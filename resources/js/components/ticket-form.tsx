import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import InputError from '@/components/input-error';
import { TicketCoreFields } from '@/components/ticket-core-fields';
import { TicketPurchaseItems } from '@/components/ticket-purchase-items';
import { TicketTypeFields } from '@/components/ticket-type-fields';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index, store, update } from '@/routes/tickets';
import type { AssetOption } from '@/types/assets';
import type {
    PurchaseItemField,
    PurchaseItemFields,
    PurchaseItemInput,
    TicketField,
    TicketFormData,
    TicketPriorityOption,
    TicketTypeOption,
} from '@/types/tickets';

type EditTicket = {
    code: string;
    title: string;
    description: string;
    type: string;
    slug: string;
    status: string;
    priority: string;
    dueAt: string | null;
    data: Record<string, string>;
    fields: TicketField[];
    items?: PurchaseItemFields[];
};

type Props = {
    priorities: TicketPriorityOption[];
    types?: TicketTypeOption[];
    locations?: AssetOption[];
    assets?: AssetOption[];
    preset?: { assetId: string; locationId: string };
    ticket?: EditTicket;
};

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

let purchaseItemSequence = 0;

/**
 * Stable identity for a purchase row so React keeps each row's state with it
 * when rows above it are removed.
 */
const createPurchaseItemId = (): string => {
    purchaseItemSequence += 1;

    return `purchase-item-${purchaseItemSequence}`;
};

const createPurchaseItem = (): PurchaseItemInput => ({
    id: createPurchaseItemId(),
    name: '',
    quantity: '1',
    unit_price: '',
    vendor: '',
    notes: '',
});

const toPurchaseItemPayloads = (
    items: PurchaseItemInput[],
): PurchaseItemFields[] =>
    items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        vendor: item.vendor,
        notes: item.notes,
    }));

const ticketFields = (
    ticket: EditTicket | undefined,
    selectedType: TicketTypeOption | undefined,
): TicketField[] =>
    ticket === undefined ? (selectedType?.fields ?? []) : ticket.fields;

const ticketFormDefaults = (
    typeId: string,
    ticket: EditTicket | undefined,
    preset: Props['preset'],
    items: PurchaseItemInput[],
): TicketFormData => ({
    ticket_type_id: typeId,
    title: ticket?.title ?? '',
    description: ticket?.description ?? '',
    priority: ticket?.priority ?? 'medium',
    due_at: ticket?.dueAt ?? '',
    location_id: preset?.locationId ?? '',
    asset_id: preset?.assetId ?? '',
    data: ticket?.data ?? {},
    items,
    attachments: [],
});

const initialTypeId = (
    types: TicketTypeOption[],
    preset: Props['preset'],
    isEdit: boolean,
): string => {
    if (isEdit) {
        return '';
    }

    const sarana = types.find((type) => type.slug === 'sarana');

    return String(
        (preset?.assetId !== '' && sarana !== undefined
            ? sarana.id
            : types[0]?.id) ?? '',
    );
};

export function TicketForm({
    priorities,
    types = [],
    locations = [],
    assets = [],
    preset,
    ticket,
}: Props) {
    const isEdit = ticket !== undefined;
    const [typeId, setTypeId] = useState(() =>
        initialTypeId(types, preset, isEdit),
    );
    const selectedType = types.find((type) => String(type.id) === typeId);
    const fields = ticketFields(ticket, selectedType);
    const isSarana = !isEdit && selectedType?.slug === 'sarana';
    const isPurchase = isEdit
        ? ticket.slug === 'purchase'
        : selectedType?.slug === 'purchase';

    const changeItem = (
        index: number,
        field: PurchaseItemField,
        value: string,
    ) => {
        form.setData(
            'items',
            form.data.items.map((item, position) =>
                position === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const addItem = () => {
        form.setData('items', [...form.data.items, createPurchaseItem()]);
    };

    const removeItem = (index: number) => {
        form.setData(
            'items',
            form.data.items.filter((_, position) => position !== index),
        );
    };

    const [initialItems] = useState<PurchaseItemInput[]>(() =>
        (ticket?.items ?? []).map((item) => ({
            ...item,
            id: createPurchaseItemId(),
        })),
    );

    const form = useForm<TicketFormData>(
        ticketFormDefaults(typeId, ticket, preset, initialItems),
    );

    const errors = form.errors as Record<string, string>;

    const purchaseTotal = form.data.items.reduce(
        (sum, item) =>
            sum + Number(item.quantity || 0) * Number(item.unit_price || 0),
        0,
    );

    const changeType = (value: string) => {
        setTypeId(value);
        form.setData('ticket_type_id', value);
        form.setData('data', {});
        form.setData('location_id', '');
        form.setData('asset_id', '');
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            items: toPurchaseItemPayloads(data.items),
        }));

        if (isEdit) {
            form.patch(update(ticket.code).url, { preserveScroll: true });

            return;
        }

        form.post(store().url, { forceFormData: true });
    };

    return (
        <form onSubmit={submit} className="grid gap-5">
            {isEdit ? (
                <div className="grid gap-1 text-sm leading-5">
                    <p className="text-muted-foreground">Jenis tiket</p>
                    <p className="font-medium">
                        {ticket.type}
                        {' · '}
                        {ticket.status}
                    </p>
                </div>
            ) : (
                <div className="grid gap-1">
                    <Label htmlFor="ticket_type_id" className={fieldLabel}>
                        Jenis tiket
                    </Label>
                    <Select value={typeId} onValueChange={changeType}>
                        <SelectTrigger
                            id="ticket_type_id"
                            className={selectControl}
                        >
                            <SelectValue placeholder="Pilih jenis tiket" />
                        </SelectTrigger>
                        <SelectContent>
                            {types.map((type) => (
                                <SelectItem
                                    key={type.id}
                                    value={String(type.id)}
                                >
                                    {type.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.ticket_type_id} />
                </div>
            )}

            <TicketCoreFields
                form={form}
                errors={errors}
                priorities={priorities}
            />

            {isSarana && (
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-1">
                        <Label htmlFor="location_id" className={fieldLabel}>
                            Lokasi
                        </Label>
                        <Select
                            value={form.data.location_id}
                            onValueChange={(value) =>
                                form.setData('location_id', value)
                            }
                        >
                            <SelectTrigger
                                id="location_id"
                                className={selectControl}
                            >
                                <SelectValue placeholder="Pilih lokasi" />
                            </SelectTrigger>
                            <SelectContent>
                                {locations.map((location) => (
                                    <SelectItem
                                        key={location.value}
                                        value={location.value}
                                    >
                                        {location.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.location_id} />
                    </div>

                    <div className="grid gap-1">
                        <Label htmlFor="asset_id" className={fieldLabel}>
                            Aset terkait
                        </Label>
                        <Select
                            value={form.data.asset_id || 'none'}
                            onValueChange={(value) =>
                                form.setData(
                                    'asset_id',
                                    value === 'none' ? '' : value,
                                )
                            }
                        >
                            <SelectTrigger
                                id="asset_id"
                                className={selectControl}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">
                                    Belum diketahui
                                </SelectItem>
                                {assets.map((asset) => (
                                    <SelectItem
                                        key={asset.value}
                                        value={asset.value}
                                    >
                                        {asset.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.asset_id} />
                    </div>
                </div>
            )}

            {fields.length > 0 && (
                <TicketTypeFields
                    fields={fields}
                    legend={`Detail ${isEdit ? ticket.type : 'jenis tiket'}`}
                    values={form.data.data}
                    errors={errors}
                    onChange={(key, value) => form.setData(`data.${key}`, value)}
                />
            )}

            {isPurchase && (
                <TicketPurchaseItems
                    items={form.data.items}
                    error={errors.items}
                    total={purchaseTotal}
                    onChange={changeItem}
                    onRemove={removeItem}
                    onAdd={addItem}
                />
            )}

            {!isEdit && (
                <div className="grid gap-1">
                    <Label htmlFor="attachments" className={fieldLabel}>
                        {isSarana ? 'Foto kerusakan' : 'Lampiran'}
                    </Label>
                    <Input
                        id="attachments"
                        type="file"
                        multiple
                        accept=".png,.jpg,.jpeg,.pdf,.txt,.log"
                        onChange={(event) =>
                            form.setData(
                                'attachments',
                                Array.from(event.target.files ?? []),
                            )
                        }
                        className="h-11 rounded-md pt-2.5 text-sm"
                    />
                    <p className="text-sm leading-5 text-muted-foreground">
                        PNG, JPG, PDF, TXT, atau LOG. Maksimal 5 MB per berkas,
                        sampai 5 berkas.
                    </p>
                    <InputError message={errors.attachments} />
                </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
                <Link
                    href={index()}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    Batal
                </Link>
                <Button
                    type="submit"
                    disabled={form.processing}
                    className="h-11 rounded-md px-4"
                >
                    {isEdit ? 'Simpan perubahan' : 'Kirim tiket'}
                </Button>
            </div>
        </form>
    );
}
