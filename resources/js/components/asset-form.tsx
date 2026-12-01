import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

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
import { store, update } from '@/routes/assets';
import type { AssetEditValues, AssetFormOptions } from '@/types/assets';

type Props = {
    options: AssetFormOptions;
    asset?: AssetEditValues;
};

type AssetFormData = {
    code: string;
    name: string;
    asset_category_id: string;
    location_id: string;
    holder_user_id: string;
    holder_division_id: string;
    status: string;
    purchased_at: string;
    purchase_price: string;
    vendor: string;
    serial_number: string;
    warranty_until: string;
    notes: string;
    photo: File | null;
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

export function AssetForm({ options, asset }: Props) {
    const isEdit = asset !== undefined;

    const form = useForm<AssetFormData>({
        code: asset?.code ?? '',
        name: asset?.name ?? '',
        asset_category_id: asset ? String(asset.categoryId) : '',
        location_id: asset?.locationId ? String(asset.locationId) : '',
        holder_user_id: asset?.holderUserId ? String(asset.holderUserId) : '',
        holder_division_id: asset?.holderDivisionId
            ? String(asset.holderDivisionId)
            : '',
        status: asset?.statusValue ?? 'active',
        purchased_at: asset?.purchasedAt ?? '',
        purchase_price:
            asset?.purchasePrice === null || asset?.purchasePrice === undefined
                ? ''
                : String(asset.purchasePrice),
        vendor: asset?.vendor ?? '',
        serial_number: asset?.serialNumber ?? '',
        warranty_until: asset?.warrantyUntil ?? '',
        notes: asset?.notes ?? '',
        photo: null,
    });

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

                <div className="grid gap-1">
                    <Label htmlFor="asset_category_id" className={fieldLabel}>
                        Kategori
                    </Label>
                    <Select
                        value={form.data.asset_category_id}
                        onValueChange={(value) =>
                            form.setData('asset_category_id', value)
                        }
                    >
                        <SelectTrigger
                            id="asset_category_id"
                            className={selectControl}
                        >
                            <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                            {options.categories.map((category) => (
                                <SelectItem
                                    key={category.value}
                                    value={category.value}
                                >
                                    {category.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.asset_category_id} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="status" className={fieldLabel}>
                        Status
                    </Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            form.setData('status', value)
                        }
                    >
                        <SelectTrigger id="status" className={selectControl}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {options.statuses.map((status) => (
                                <SelectItem
                                    key={status.value}
                                    value={status.value}
                                >
                                    {status.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="location_id" className={fieldLabel}>
                        Lokasi
                    </Label>
                    <Select
                        value={form.data.location_id || 'none'}
                        onValueChange={(value) =>
                            form.setData(
                                'location_id',
                                value === 'none' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger
                            id="location_id"
                            className={selectControl}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">
                                Belum ditetapkan
                            </SelectItem>
                            {options.locations.map((location) => (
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
                    <Label htmlFor="holder_user_id" className={fieldLabel}>
                        Pemegang
                    </Label>
                    <Select
                        value={form.data.holder_user_id || 'none'}
                        onValueChange={(value) =>
                            form.setData(
                                'holder_user_id',
                                value === 'none' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger
                            id="holder_user_id"
                            className={selectControl}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">
                                Belum ditetapkan
                            </SelectItem>
                            {options.holders.map((holder) => (
                                <SelectItem
                                    key={holder.value}
                                    value={holder.value}
                                >
                                    {holder.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.holder_user_id} />
                </div>

                <div className="grid gap-1">
                    <Label htmlFor="holder_division_id" className={fieldLabel}>
                        Divisi pemegang
                    </Label>
                    <Select
                        value={form.data.holder_division_id || 'none'}
                        onValueChange={(value) =>
                            form.setData(
                                'holder_division_id',
                                value === 'none' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger
                            id="holder_division_id"
                            className={selectControl}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">
                                Belum ditetapkan
                            </SelectItem>
                            {options.divisions.map((division) => (
                                <SelectItem
                                    key={division.value}
                                    value={division.value}
                                >
                                    {division.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.holder_division_id} />
                </div>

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
                    {form.processing
                        ? 'Menyimpan…'
                        : isEdit
                          ? 'Simpan perubahan'
                          : 'Simpan aset'}
                </Button>
                <p className="text-sm leading-5 text-muted-foreground">
                    Perubahan status dan atribut tercatat pada riwayat aset.
                </p>
            </div>
        </form>
    );
}
