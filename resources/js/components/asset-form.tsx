import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { AssetSelectFields } from '@/components/asset-select-fields';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store, update } from '@/routes/assets';
import type {
    AssetEditValues,
    AssetFormData,
    AssetFormOptions,
} from '@/types/assets';

type Props = {
    options: AssetFormOptions;
    asset?: AssetEditValues;
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const toInputValue = (value: string | null | undefined): string => value ?? '';

const assetFormDefaults = (asset?: AssetEditValues): AssetFormData => {
    if (asset === undefined) {
        return {
            code: '',
            name: '',
            asset_category_id: '',
            location_id: '',
            holder_user_id: '',
            holder_division_id: '',
            status: 'active',
            purchased_at: '',
            purchase_price: '',
            vendor: '',
            serial_number: '',
            warranty_until: '',
            notes: '',
            photo: null,
        };
    }

    return {
        code: asset.code,
        name: asset.name,
        asset_category_id: String(asset.categoryId),
        location_id: asset.locationId ? String(asset.locationId) : '',
        holder_user_id: asset.holderUserId ? String(asset.holderUserId) : '',
        holder_division_id: asset.holderDivisionId
            ? String(asset.holderDivisionId)
            : '',
        status: asset.statusValue,
        purchased_at: toInputValue(asset.purchasedAt),
        purchase_price:
            asset.purchasePrice === null ? '' : String(asset.purchasePrice),
        vendor: toInputValue(asset.vendor),
        serial_number: toInputValue(asset.serialNumber),
        warranty_until: toInputValue(asset.warrantyUntil),
        notes: toInputValue(asset.notes),
        photo: null,
    };
};

const submitLabel = (isEdit: boolean, processing: boolean): string => {
    if (processing) {
        return 'Menyimpan…';
    }

    return isEdit ? 'Simpan perubahan' : 'Simpan aset';
};

export function AssetForm({ options, asset }: Props) {
    const isEdit = asset !== undefined;

    const form = useForm<AssetFormData>(assetFormDefaults(asset));

    const errors = form.errors as Record<string, string>;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isEdit) {
            form.transform((data) => ({ ...data, _method: 'patch' }));
            form.post(update(asset.code).url, { forceFormData: true });

            return;
        }

        form.post(store().url, { forceFormData: true });
    };

    return (
        <form onSubmit={submit} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-1">
                    <Label htmlFor="code" className={fieldLabel}>
                        Kode aset
                    </Label>
                    <Input
                        id="code"
                        value={form.data.code}
                        onChange={(event) =>
                            form.setData(
                                'code',
                                event.target.value.toUpperCase(),
                            )
                        }
                        placeholder="AST-0001"
                        required
                        className={`${inputControl} font-mono`}
                    />
                    <InputError message={errors.code} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="name" className={fieldLabel}>
                        Nama aset
                    </Label>
                    <Input
                        id="name"
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                        placeholder="Laptop ThinkPad T14"
                        required
                        className={inputControl}
                    />
                    <InputError message={errors.name} />
                </div>

                <AssetSelectFields
                    form={form}
                    errors={errors}
                    options={options}
                />

                <div className="grid gap-1">
                    <Label htmlFor="purchased_at" className={fieldLabel}>
                        Tanggal beli
                    </Label>
                    <Input
                        id="purchased_at"
                        type="date"
                        value={form.data.purchased_at}
                        onChange={(event) =>
                            form.setData('purchased_at', event.target.value)
                        }
                        className={inputControl}
                    />
                    <InputError message={errors.purchased_at} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="purchase_price" className={fieldLabel}>
                        Harga beli
                    </Label>
                    <Input
                        id="purchase_price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.data.purchase_price}
                        onChange={(event) =>
                            form.setData('purchase_price', event.target.value)
                        }
                        placeholder="18500000"
                        className={inputControl}
                    />
                    <InputError message={errors.purchase_price} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="vendor" className={fieldLabel}>
                        Vendor
                    </Label>
                    <Input
                        id="vendor"
                        value={form.data.vendor}
                        onChange={(event) =>
                            form.setData('vendor', event.target.value)
                        }
                        className={inputControl}
                    />
                    <InputError message={errors.vendor} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="serial_number" className={fieldLabel}>
                        Serial number
                    </Label>
                    <Input
                        id="serial_number"
                        value={form.data.serial_number}
                        onChange={(event) =>
                            form.setData('serial_number', event.target.value)
                        }
                        className={inputControl}
                    />
                    <InputError message={errors.serial_number} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="warranty_until" className={fieldLabel}>
                        Garansi sampai
                    </Label>
                    <Input
                        id="warranty_until"
                        type="date"
                        value={form.data.warranty_until}
                        onChange={(event) =>
                            form.setData('warranty_until', event.target.value)
                        }
                        className={inputControl}
                    />
                    <InputError message={errors.warranty_until} />
                </div>
            </div>

            <div className="grid gap-1">
                <Label htmlFor="notes" className={fieldLabel}>
                    Catatan
                </Label>
                <textarea
                    id="notes"
                    value={form.data.notes}
                    onChange={(event) =>
                        form.setData('notes', event.target.value)
                    }
                    rows={3}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                />
                <InputError message={errors.notes} />
            </div>

            <div className="grid gap-1">
                <Label htmlFor="photo" className={fieldLabel}>
                    Foto aset
                </Label>
                <Input
                    id="photo"
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={(event) =>
                        form.setData('photo', event.target.files?.[0] ?? null)
                    }
                    className="h-11 w-full rounded-md py-2 text-sm shadow-none"
                />
                <p className="text-sm leading-5 text-muted-foreground">
                    PNG atau JPG, maksimal 5 MB.
                </p>
                <InputError message={errors.photo} />
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <Button
                    type="submit"
                    disabled={form.processing}
                    className="h-11 rounded-md px-4"
                >
                    {submitLabel(isEdit, form.processing)}
                </Button>
                <p className="text-sm leading-5 text-muted-foreground">
                    Perubahan status dan atribut tercatat pada riwayat aset.
                </p>
            </div>
        </form>
    );
}
