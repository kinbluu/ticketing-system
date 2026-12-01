import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PurchaseItemField, PurchaseItemInput } from '@/types/tickets';

type Props = {
    items: PurchaseItemInput[];
    error?: string;
    total: number;
    onChange: (index: number, field: PurchaseItemField, value: string) => void;
    onRemove: (index: number) => void;
    onAdd: () => void;
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const priceFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

/**
 * Purchase rows. Each row carries a client-side id so React keeps the row's
 * inputs with it when a row above it is removed.
 */
export function TicketPurchaseItems({
    items,
    error,
    total,
    onChange,
    onRemove,
    onAdd,
}: Props) {
    return (
        <fieldset className="grid gap-3">
            <legend className="text-sm leading-5 font-medium">
                Item pembelian
            </legend>

            {items.length === 0 ? (
                <p className="text-sm leading-5 text-muted-foreground">
                    Belum ada item. Tambahkan baris item yang akan
                    dibeli beserta jumlah dan harganya.
                </p>
            ) : (
                <ul className="grid gap-3">
                    {items.map((item, index) => (
                        <li
                            key={item.id}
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
                                            onChange(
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
                                            onChange(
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
                                            onChange(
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
                                            onChange(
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
                                    onClick={() => onRemove(index)}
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
                    onClick={onAdd}
                >
                    Tambah item
                </Button>
                <p className="text-sm leading-5 font-medium">
                    Total {priceFormatter.format(total)}
                </p>
            </div>

            <InputError message={error} />
        </fieldset>
    );
}
