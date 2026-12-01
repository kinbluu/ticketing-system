import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import PurchaseItemController from '@/actions/App/Http/Controllers/PurchaseItemController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { currency } from '@/lib/format';
import { show as assetShow } from '@/routes/assets';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketPurchaseSummary({ ticket }: Props) {
    const convertible = ticket.purchaseItems.filter(
        (item) => item.assetCode === null,
    );
    const convertForm = useForm({
        item: String(convertible[0]?.id ?? ''),
        code: '',
        asset_category_id: ticket.convertOptions?.categories[0]?.value ?? '',
        location_id: '',
        holder_user_id: '',
    });

    const submitConvert = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        convertForm.post(
            PurchaseItemController.convert.url({
                ticket: ticket.code,
                item: Number(convertForm.data.item),
            }),
            { preserveScroll: true },
        );
    };

    if (ticket.purchaseItems.length === 0) {
        return null;
    }

    return (
        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Item pembelian</h2>

            <ul className="grid gap-2">
                {ticket.purchaseItems.map((item) => (
                    <li
                        key={item.id}
                        className="grid gap-0.5"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium">
                                {item.name}
                            </p>
                            <p className="text-sm">
                                {currency(item.total)}
                            </p>
                        </div>
                        <p className="text-sm leading-5 text-muted-foreground">
                            {item.quantity} ×{' '}
                            {currency(item.unitPrice)}
                            {item.vendor
                                ? ` · ${item.vendor}`
                                : ''}
                        </p>
                        {item.assetCode && (
                            <Link
                                href={assetShow(
                                    item.assetCode,
                                )}
                                className="font-mono text-sm text-primary hover:underline"
                            >
                                {item.assetCode}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>

            <p className="border-t border-border pt-2 text-sm font-medium">
                Total {currency(ticket.purchaseTotal)}
            </p>

            {ticket.permissions.convert &&
                ticket.convertOptions !== null &&
                convertible.length > 0 && (
                    <form
                        onSubmit={submitConvert}
                        className="grid gap-3 border-t border-border pt-3"
                    >
                        <p className="text-sm leading-5 font-medium">
                            Konversi item menjadi aset
                        </p>

                        <Select
                            value={convertForm.data.item}
                            onValueChange={(value) =>
                                convertForm.setData(
                                    'item',
                                    value,
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Item"
                                className={control}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {convertible.map((item) => (
                                    <SelectItem
                                        key={item.id}
                                        value={String(
                                            item.id,
                                        )}
                                    >
                                        {item.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Input
                            value={convertForm.data.code}
                            onChange={(event) =>
                                convertForm.setData(
                                    'code',
                                    event.target.value.toUpperCase(),
                                )
                            }
                            placeholder="Kode aset, misalnya AST-0012"
                            aria-label="Kode aset"
                            className={control}
                        />
                        <InputError
                            message={
                                convertForm.errors.code
                            }
                        />

                        <Select
                            value={
                                convertForm.data
                                    .asset_category_id
                            }
                            onValueChange={(value) =>
                                convertForm.setData(
                                    'asset_category_id',
                                    value,
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Kategori"
                                className={control}
                            >
                                <SelectValue placeholder="Kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                {ticket.convertOptions.categories.map(
                                    (category) => (
                                        <SelectItem
                                            key={
                                                category.value
                                            }
                                            value={
                                                category.value
                                            }
                                        >
                                            {category.label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <InputError
                            message={
                                convertForm.errors
                                    .asset_category_id
                            }
                        />

                        <Select
                            value={
                                convertForm.data
                                    .location_id || 'none'
                            }
                            onValueChange={(value) =>
                                convertForm.setData(
                                    'location_id',
                                    value === 'none'
                                        ? ''
                                        : value,
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Lokasi"
                                className={control}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">
                                    Tanpa lokasi
                                </SelectItem>
                                {ticket.convertOptions.locations.map(
                                    (location) => (
                                        <SelectItem
                                            key={
                                                location.value
                                            }
                                            value={
                                                location.value
                                            }
                                        >
                                            {location.label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>

                        <Select
                            value={
                                convertForm.data
                                    .holder_user_id ||
                                'none'
                            }
                            onValueChange={(value) =>
                                convertForm.setData(
                                    'holder_user_id',
                                    value === 'none'
                                        ? ''
                                        : value,
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Pemegang"
                                className={control}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">
                                    Tanpa pemegang
                                </SelectItem>
                                {ticket.convertOptions.holders.map(
                                    (holder) => (
                                        <SelectItem
                                            key={
                                                holder.value
                                            }
                                            value={
                                                holder.value
                                            }
                                        >
                                            {holder.label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>

                        <Button
                            type="submit"
                            variant="secondary"
                            disabled={
                                convertForm.processing
                            }
                            className="h-11 justify-self-start rounded-md px-4"
                        >
                            Konversi ke aset
                        </Button>
                    </form>
                )}
        </section>
    );
}
