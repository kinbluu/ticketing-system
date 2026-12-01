import type { InertiaForm } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { AssetFormData, AssetFormOptions } from '@/types/assets';

type Props = {
    form: InertiaForm<AssetFormData>;
    errors: Record<string, string>;
    options: AssetFormOptions;
};

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

/**
 * The option-backed fields of the asset form. Returned as a fragment so the
 * fields keep flowing inside the parent's two-column grid.
 */
export function AssetSelectFields({ form, errors, options }: Props) {
    return (
        <>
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
                onValueChange={(value) => form.setData('status', value)}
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
        </>
    );
}
