import { Link, router, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketAssetController from '@/actions/App/Http/Controllers/TicketAssetController';
import { AssetStatusBadge } from '@/components/asset-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { show as assetShow } from '@/routes/assets';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketAssets({ ticket }: Props) {
    const assetForm = useForm({
        asset_id: ticket.assetOptions[0]?.value ?? '',
    });

    const submitAsset = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        assetForm.post(TicketAssetController.store.url({ ticket: ticket.code }), {
            preserveScroll: true,
            onSuccess: () => assetForm.reset(),
        });
    };

    const unlinkAsset = (code: string) => {
        router.delete(
            TicketAssetController.destroy.url({
                ticket: ticket.code,
                asset: code,
            }),
            { preserveScroll: true },
        );
    };

    return (
        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Aset terkait</h2>

            {ticket.assets.length === 0 ? (
                <p className="text-sm leading-5 text-muted-foreground">
                    Belum ada aset yang ditautkan ke tiket ini.
                </p>
            ) : (
                <ul className="grid gap-3">
                    {ticket.assets.map((asset) => (
                        <li
                            key={asset.code}
                            className="grid gap-1"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <Link
                                    href={assetShow(asset.code)}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    {asset.name}
                                </Link>
                                <AssetStatusBadge
                                    value={asset.statusValue}
                                >
                                    {asset.status}
                                </AssetStatusBadge>
                            </div>
                            <p className="text-sm leading-5 text-muted-foreground">
                                <span className="font-mono">
                                    {asset.code}
                                </span>
                                {' · '}
                                {asset.category}
                                {asset.location
                                    ? ` · ${asset.location}`
                                    : ''}
                            </p>
                            {ticket.permissions.link && (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="h-9 justify-self-start rounded-md px-3"
                                    onClick={() =>
                                        unlinkAsset(asset.code)
                                    }
                                >
                                    Lepas
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {ticket.permissions.link &&
                ticket.assetOptions.length > 0 && (
                    <form
                        onSubmit={submitAsset}
                        className="grid gap-3 border-t border-border pt-3"
                    >
                        <Label
                            htmlFor="asset_id"
                            className={fieldLabel}
                        >
                            Tautkan aset
                        </Label>
                        <Select
                            value={assetForm.data.asset_id}
                            onValueChange={(value) =>
                                assetForm.setData(
                                    'asset_id',
                                    value,
                                )
                            }
                        >
                            <SelectTrigger
                                id="asset_id"
                                className={control}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {ticket.assetOptions.map(
                                    (option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <InputError
                            message={assetForm.errors.asset_id}
                        />
                        <Button
                            type="submit"
                            variant="secondary"
                            disabled={assetForm.processing}
                            className="h-11 justify-self-start rounded-md px-4"
                        >
                            Tautkan
                        </Button>
                    </form>
                )}
        </section>
    );
}
