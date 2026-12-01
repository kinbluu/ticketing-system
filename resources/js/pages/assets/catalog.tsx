import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';

import AssetCatalogController from '@/actions/App/Http/Controllers/AssetCatalogController';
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
import { index } from '@/routes/assets';
import type { CatalogCategory, CatalogLocation } from '@/types/assets';

type Props = {
    categories: CatalogCategory[];
    locations: CatalogLocation[];
    permissions: { manage: boolean };
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

export default function AssetCatalog({
    categories,
    locations,
    permissions,
}: Props) {
    const categoryForm = useForm({ name: '' });
    const locationForm = useForm({ name: '', parent_id: '' });

    const categoryErrors = categoryForm.errors as Record<string, string>;
    const locationErrors = locationForm.errors as Record<string, string>;

    const submitCategory = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        categoryForm.post(AssetCatalogController.storeCategory().url, {
            preserveScroll: true,
            onSuccess: () => categoryForm.reset(),
        });
    };

    const submitLocation = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        locationForm.post(AssetCatalogController.storeLocation().url, {
            preserveScroll: true,
            onSuccess: () => locationForm.reset(),
        });
    };

    const removeCategory = (id: number) => {
        router.delete(AssetCatalogController.destroyCategory(id).url, {
            preserveScroll: true,
        });
    };

    const removeLocation = (id: number) => {
        router.delete(AssetCatalogController.destroyLocation(id).url, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Katalog aset" />

            <div className="mx-auto grid w-full max-w-[880px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Katalog aset
                    </h1>
                    <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                        Kategori dipakai untuk menggolongkan aset. Lokasi
                        berjenjang menyimpan Gedung, Lantai, dan Ruangan dalam
                        satu relasi induk.
                    </p>
                </header>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <h2 className={cardHeading}>Kategori</h2>

                    {categories.length === 0 ? (
                        <p className="mt-2 text-sm leading-5 text-muted-foreground">
                            Belum ada kategori.
                        </p>
                    ) : (
                        <ul className="mt-3 grid gap-2">
                            {categories.map((category) => (
                                <li
                                    key={category.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"
                                >
                                    <div className="grid gap-0.5">
                                        <p className="text-sm font-medium">
                                            {category.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {category.assetCount} aset
                                        </p>
                                    </div>
                                    {permissions.manage && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="h-10 rounded-md px-3"
                                            onClick={() =>
                                                removeCategory(category.id)
                                            }
                                        >
                                            <Trash2 aria-hidden="true" />
                                            Hapus
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    <InputError message={categoryErrors.category} />

                    {permissions.manage && (
                        <form
                            onSubmit={submitCategory}
                            className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end"
                        >
                            <div className="grid gap-1">
                                <Label
                                    htmlFor="category-name"
                                    className={fieldLabel}
                                >
                                    Kategori baru
                                </Label>
                                <Input
                                    id="category-name"
                                    value={categoryForm.data.name}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Elektronik"
                                    required
                                    className={inputControl}
                                />
                                <InputError message={categoryErrors.name} />
                            </div>
                            <Button
                                type="submit"
                                disabled={categoryForm.processing}
                                className="h-11 rounded-md px-4"
                            >
                                Tambah kategori
                            </Button>
                        </form>
                    )}
                </section>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <h2 className={cardHeading}>Lokasi</h2>

                    {locations.length === 0 ? (
                        <p className="mt-2 text-sm leading-5 text-muted-foreground">
                            Belum ada lokasi.
                        </p>
                    ) : (
                        <ul className="mt-3 grid gap-2">
                            {locations.map((location) => (
                                <li
                                    key={location.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"
                                >
                                    <div className="grid gap-0.5">
                                        <p className="text-sm font-medium">
                                            {location.path}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {location.assetCount} aset
                                        </p>
                                    </div>
                                    {permissions.manage && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="h-10 rounded-md px-3"
                                            onClick={() =>
                                                removeLocation(location.id)
                                            }
                                        >
                                            <Trash2 aria-hidden="true" />
                                            Hapus
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    <InputError message={locationErrors.location} />

                    {permissions.manage && (
                        <form
                            onSubmit={submitLocation}
                            className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                        >
                            <div className="grid gap-1">
                                <Label
                                    htmlFor="location-name"
                                    className={fieldLabel}
                                >
                                    Lokasi baru
                                </Label>
                                <Input
                                    id="location-name"
                                    value={locationForm.data.name}
                                    onChange={(event) =>
                                        locationForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Ruang 101"
                                    required
                                    className={inputControl}
                                />
                                <InputError message={locationErrors.name} />
                            </div>

                            <div className="grid gap-1">
                                <Label
                                    htmlFor="location-parent"
                                    className={fieldLabel}
                                >
                                    Induk
                                </Label>
                                <Select
                                    value={
                                        locationForm.data.parent_id || 'none'
                                    }
                                    onValueChange={(value) =>
                                        locationForm.setData(
                                            'parent_id',
                                            value === 'none' ? '' : value,
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="location-parent"
                                        className="h-11 w-full rounded-md bg-card px-3 text-sm"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Tanpa induk
                                        </SelectItem>
                                        {locations.map((location) => (
                                            <SelectItem
                                                key={location.id}
                                                value={String(location.id)}
                                            >
                                                {location.path}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={locationErrors.parent_id}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={locationForm.processing}
                                className="h-11 rounded-md px-4"
                            >
                                Tambah lokasi
                            </Button>
                        </form>
                    )}
                </section>
            </div>
        </>
    );
}

AssetCatalog.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
