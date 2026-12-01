import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import InputError from '@/components/input-error';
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
    TicketField,
    TicketPriorityOption,
    TicketTypeOption,
} from '@/types/tickets';

type TicketFormData = {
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
    items?: PurchaseItemInput[];
};

type PurchaseItemInput = {
    name: string;
    quantity: string;
    unit_price: string;
    vendor: string;
    notes: string;
};

type Props = {
    priorities: TicketPriorityOption[];
    types?: TicketTypeOption[];
    locations?: AssetOption[];
    assets?: AssetOption[];
    preset?: { assetId: string; locationId: string };
    ticket?: EditTicket;
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

export function TicketForm({
    priorities,
    types = [],
    locations = [],
    assets = [],
    preset,
    ticket,
}: Props) {
    const isEdit = ticket !== undefined;
    const [typeId, setTypeId] = useState(() => {
        if (isEdit) {
            return '';
        }

        const sarana = types.find((type) => type.slug === 'sarana');

        return String(
            (preset?.assetId !== '' && sarana !== undefined
                ? sarana.id
                : types[0]?.id) ?? '',
        );
    });
    const selectedType = types.find((type) => String(type.id) === typeId);
    const fields = isEdit ? ticket.fields : (selectedType?.fields ?? []);
    const isSarana = !isEdit && selectedType?.slug === 'sarana';
    const isPurchase = isEdit
        ? ticket.slug === 'purchase'
        : selectedType?.slug === 'purchase';

    const priceFormatter = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    });

    const changeItem = (
        index: number,
        field: keyof PurchaseItemInput,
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
        form.setData('items', [
            ...form.data.items,
            {
                name: '',
                quantity: '1',
                unit_price: '',
                vendor: '',
                notes: '',
            },
        ]);
    };

    const removeItem = (index: number) => {
        form.setData(
            'items',
            form.data.items.filter((_, position) => position !== index),
        );
    };

    const form = useForm<TicketFormData>({
        ticket_type_id: typeId,
        title: ticket?.title ?? '',
        description: ticket?.description ?? '',
        priority: ticket?.priority ?? 'medium',
        due_at: ticket?.dueAt ?? '',
        location_id: preset?.locationId ?? '',
        asset_id: preset?.assetId ?? '',
        data: ticket?.data ?? {},
        items: ticket?.items ?? [],
        attachments: [],
    });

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

            <div className="grid gap-1">
                <Label htmlFor="title" className={fieldLabel}>
                    Judul
                </Label>
                <Input
                    id="title"
                    value={form.data.title}
                    onChange={(event) =>
                        form.setData('title', event.target.value)
                    }
                    placeholder="Ringkas masalah dalam satu baris"
                    required
                    className={inputControl}
                />
                <InputError message={errors.title} />
            </div>

            <div className="grid gap-1">
                <Label htmlFor="description" className={fieldLabel}>
                    Deskripsi
                </Label>
                <textarea
                    id="description"
                    value={form.data.description}
                    onChange={(event) =>
                        form.setData('description', event.target.value)
                    }
                    rows={5}
                    required
                    placeholder="Ceritakan apa yang terjadi dan apa yang sudah dicoba"
                    className="w-full rounded-md border-0 bg-muted px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                />
                <InputError message={errors.description} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-1">
                    <Label htmlFor="priority" className={fieldLabel}>
                        Prioritas
                    </Label>
                    <Select
                        value={form.data.priority}
                        onValueChange={(value) =>
                            form.setData('priority', value)
                        }
                    >
                        <SelectTrigger id="priority" className={selectControl}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {priorities.map((priority) => (
                                <SelectItem
                                    key={priority.value}
                                    value={priority.value}
                                >
                                    {priority.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.priority} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="due_at" className={fieldLabel}>
                        Tenggat
                    </Label>
                    <Input
                        id="due_at"
                        type="datetime-local"
                        value={form.data.due_at}
                        onChange={(event) =>
                            form.setData('due_at', event.target.value)
                        }
                        className={inputControl}
                    />
                    <InputError message={errors.due_at} />
                </div>
            </div>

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
                <fieldset className="grid gap-4">
                    <legend className="text-sm leading-5 font-medium">
                        Detail {isEdit ? ticket.type : 'jenis tiket'}
                    </legend>

                    {fields.map((field) => {
                        const value = form.data.data[field.key] ?? '';
                        const error = errors[`data.${field.key}`];

                        return (
                            <div key={field.key} className="grid gap-1">
                                <Label
                                    htmlFor={`field-${field.key}`}
                                    className={fieldLabel}
                                >
                                    {field.label}
                                    {field.required && (
                                        <span
                                            aria-hidden="true"
                                            className="text-danger"
                                        >
                                            {' *'}
                                        </span>
                                    )}
                                </Label>

                                {field.inputType === 'select' ? (
                                    <Select
                                        value={value}
                                        onValueChange={(next) =>
                                            form.setData(
                                                `data.${field.key}`,
                                                next,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id={`field-${field.key}`}
                                            className={selectControl}
                                            aria-required={field.required}
                                        >
                                            <SelectValue placeholder="Pilih nilai" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {field.options.map((option) => (
                                                <SelectItem
                                                    key={option}
                                                    value={option}
                                                >
                                                    {option}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                ) : field.inputType === 'textarea' ? (
                                    <textarea
                                        id={`field-${field.key}`}
                                        value={value}
                                        onChange={(event) =>
                                            form.setData(
                                                `data.${field.key}`,
                                                event.target.value,
                                            )
                                        }
                                        rows={4}
                                        required={field.required}
                                        aria-invalid={Boolean(error)}
                                        className="w-full rounded-md border-0 bg-muted px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                    />
                                ) : (
                                    <Input
                                        id={`field-${field.key}`}
                                        type={
                                            field.inputType === 'number'
                                                ? 'number'
                                                : field.inputType === 'date'
                                                  ? 'date'
                                                  : 'text'
                                        }
                                        value={value}
                                        onChange={(event) =>
                                            form.setData(
                                                `data.${field.key}`,
                                                event.target.value,
                                            )
                                        }
                                        required={field.required}
                                        aria-invalid={Boolean(error)}
                                        className={inputControl}
                                    />
                                )}

                                <InputError message={error} />
                            </div>
                        );
                    })}
                </fieldset>
            )}

            {isPurchase && (
                <fieldset className="grid gap-3">
                    <legend className="text-sm leading-5 font-medium">
                        Item pembelian
                    </legend>

                    {form.data.items.length === 0 ? (
                        <p className="text-sm leading-5 text-muted-foreground">
                            Belum ada item. Tambahkan baris item yang akan
                            dibeli beserta jumlah dan harganya.
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {form.data.items.map((item, index) => (
                                <li
                                    key={index}
                                    className="grid gap-2 rounded-xl border border-border p-3"
                                >
                                    <div className="grid gap-2 md:grid-cols-[2fr_0.6fr_1fr]">
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`item-name-${index}`}
                                                className={fieldLabel}
                                            >
                                                Nama item
                                            </Label>
                                            <Input
                                                id={`item-name-${index}`}
                                                value={item.name}
                                                onChange={(event) =>
                                                    changeItem(
                                                        index,
                                                        'name',
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputControl}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`item-qty-${index}`}
                                                className={fieldLabel}
                                            >
                                                Qty
                                            </Label>
                                            <Input
                                                id={`item-qty-${index}`}
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(event) =>
                                                    changeItem(
                                                        index,
                                                        'quantity',
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputControl}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`item-price-${index}`}
                                                className={fieldLabel}
                                            >
                                                Harga satuan
                                            </Label>
                                            <Input
                                                id={`item-price-${index}`}
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item.unit_price}
                                                onChange={(event) =>
                                                    changeItem(
                                                        index,
                                                        'unit_price',
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputControl}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-2 md:grid-cols-[2fr_auto] md:items-end">
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`item-vendor-${index}`}
                                                className={fieldLabel}
                                            >
                                                Vendor
                                            </Label>
                                            <Input
                                                id={`item-vendor-${index}`}
                                                value={item.vendor}
                                                onChange={(event) =>
                                                    changeItem(
                                                        index,
                                                        'vendor',
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputControl}
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            className="h-11 rounded-md px-3"
                                            onClick={() => removeItem(index)}
                                        >
                                            Hapus
                                        </Button>
                                    </div>

                                    <p className="text-sm leading-5 text-muted-foreground">
                                        Subtotal{' '}
                                        {priceFormatter.format(
                                            Number(item.quantity || 0) *
                                                Number(item.unit_price || 0),
                                        )}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button
                            type="button"
                            variant="secondary"
                            className="h-11 rounded-md px-4"
                            onClick={addItem}
                        >
                            Tambah item
                        </Button>
                        <p className="text-sm leading-5 font-medium">
                            Total {priceFormatter.format(purchaseTotal)}
                        </p>
                    </div>

                    <InputError message={errors.items} />
                </fieldset>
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
