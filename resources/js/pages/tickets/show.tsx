import { Head, Link, router, useForm } from '@inertiajs/react';
import { Paperclip, Pencil, TicketIcon, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';

import PurchaseItemController from '@/actions/App/Http/Controllers/PurchaseItemController';
import TicketApprovalController from '@/actions/App/Http/Controllers/TicketApprovalController';
import TicketAssignmentController from '@/actions/App/Http/Controllers/TicketAssignmentController';
import TicketAssetController from '@/actions/App/Http/Controllers/TicketAssetController';
import TicketAttachmentController from '@/actions/App/Http/Controllers/TicketAttachmentController';
import TicketCommentController from '@/actions/App/Http/Controllers/TicketCommentController';
import TicketParentController from '@/actions/App/Http/Controllers/TicketParentController';
import TicketStatusController from '@/actions/App/Http/Controllers/TicketStatusController';
import { AssetStatusBadge } from '@/components/asset-badge';
import InputError from '@/components/input-error';
import {
    TicketBadge,
    priorityTone,
    slaTone,
    statusTone,
} from '@/components/ticket-badge';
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
import { cn } from '@/lib/utils';
import { show as assetShow } from '@/routes/assets';
import { destroy, edit, index, show } from '@/routes/tickets';
import type { TicketDetail, TicketTone } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

const cardHeading = 'text-base leading-5 font-medium';

const approvalTone = (status: string): TicketTone =>
    status === 'approved'
        ? 'success'
        : status === 'rejected'
          ? 'danger'
          : 'warning';

const approvalLabel = (status: string): string =>
    status === 'approved'
        ? 'Disetujui'
        : status === 'rejected'
          ? 'Ditolak'
          : 'Menunggu';

export default function TicketShow({ ticket }: Props) {
    const dateFormatter = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    const formatDate = (value: string | null) =>
        value ? dateFormatter.format(new Date(value)) : '—';

    const reply = useForm({ type: 'public', body: '' });
    const statusForm = useForm({
        status_id: ticket.statusOptions[0]?.value ?? '',
    });
    const assignment = useForm({
        team_id: ticket.teamId ? String(ticket.teamId) : 'none',
        assignee_id: ticket.assigneeId ? String(ticket.assigneeId) : 'none',
    });
    const attachmentForm = useForm<{ attachments: File[] }>({
        attachments: [],
    });
    const parentForm = useForm({ parent_code: '' });
    const assetForm = useForm({
        asset_id: ticket.assetOptions[0]?.value ?? '',
    });
    const approvalForm = useForm({ decision: 'approve', note: '' });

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

    const currency = (value: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(value);

    const metadata: Array<[string, string]> = [
        ['Jenis', ticket.type],
        ['Pelapor', ticket.requester],
        ...(ticket.location === null
            ? []
            : [['Lokasi', ticket.location] as [string, string]]),
        ['Tim', ticket.team ?? 'Belum ditetapkan'],
        ['Assignee', ticket.assignee ?? 'Belum ditugaskan'],
        ['Tenggat', formatDate(ticket.dueAt)],
        ['Dibuat', formatDate(ticket.createdAt)],
    ];

    const submitReply = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        reply.post(TicketCommentController.store.url({ ticket: ticket.code }), {
            preserveScroll: true,
            onSuccess: () => reply.reset('body'),
        });
    };

    const submitStatus = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        statusForm.patch(
            TicketStatusController.update.url({ ticket: ticket.code }),
            { preserveScroll: true },
        );
    };

    const submitAssignment = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        assignment.transform((data) => ({
            team_id: data.team_id === 'none' ? '' : data.team_id,
            assignee_id: data.assignee_id === 'none' ? '' : data.assignee_id,
        }));
        assignment.patch(
            TicketAssignmentController.update.url({ ticket: ticket.code }),
            { preserveScroll: true },
        );
    };

    const submitAttachments = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        attachmentForm.post(
            TicketAttachmentController.store.url({ ticket: ticket.code }),
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => attachmentForm.reset(),
            },
        );
    };

    const submitParent = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        parentForm.post(
            TicketParentController.store.url({ ticket: ticket.code }),
            {
                preserveScroll: true,
                onSuccess: () => parentForm.reset(),
            },
        );
    };

    const decide = (decision: 'approve' | 'reject') => {
        approvalForm.transform((data) => ({ ...data, decision }));
        approvalForm.post(
            TicketApprovalController.update.url({ ticket: ticket.code }),
            {
                preserveScroll: true,
                onSuccess: () => approvalForm.reset('note'),
            },
        );
    };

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

    const submitAsset = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        assetForm.post(
            TicketAssetController.store.url({ ticket: ticket.code }),
            {
                preserveScroll: true,
                onSuccess: () => assetForm.reset(),
            },
        );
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

    const unlinkParent = () => {
        router.delete(
            TicketParentController.destroy.url({ ticket: ticket.code }),
            { preserveScroll: true },
        );
    };

    const deleteTicket = () => {
        if (
            !window.confirm(
                'Hapus tiket ini? Tindakan ini tidak dapat dibatalkan.',
            )
        ) {
            return;
        }

        router.delete(destroy(ticket.code).url);
    };

    return (
        <>
            <Head title={`${ticket.code} · ${ticket.title}`} />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-3 pb-1">
                    <div className="grid gap-2">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            Detail tiket
                        </h1>
                        <p className="font-mono text-[15px] leading-[22px] text-muted-foreground">
                            {ticket.code}
                            {' · '}
                            {ticket.title}
                        </p>
                    </div>

                    {(ticket.permissions.update ||
                        ticket.permissions.delete) && (
                        <div className="flex flex-wrap gap-2">
                            {ticket.permissions.update && (
                                <Button
                                    variant="secondary"
                                    className="h-11 rounded-md px-4"
                                    asChild
                                >
                                    <Link href={edit(ticket.code)}>
                                        <Pencil
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Edit tiket
                                    </Link>
                                </Button>
                            )}
                            {ticket.permissions.delete && (
                                <Button
                                    variant="secondary"
                                    onClick={deleteTicket}
                                    className="h-11 rounded-md px-4 text-danger"
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Hapus
                                </Button>
                            )}
                        </div>
                    )}
                </header>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-6">
                    <div className="grid gap-4">
                        <section className="rounded-2xl p-6 helpdesk-surface">
                            <h2 className={cardHeading}>Percakapan</h2>

                            {ticket.comments.length === 0 ? (
                                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                                    Belum ada balasan pada tiket ini.
                                </p>
                            ) : (
                                <div className="mt-4 grid gap-3">
                                    {ticket.comments.map((comment) => (
                                        <article
                                            key={comment.id}
                                            className={cn(
                                                '-mx-2 grid rounded-2xl px-2 py-3',
                                                comment.internal
                                                    ? 'bg-warning-bg'
                                                    : 'bg-subtle',
                                            )}
                                        >
                                            <TicketBadge
                                                tone={
                                                    comment.internal
                                                        ? 'warning'
                                                        : 'info'
                                                }
                                                className="justify-self-start"
                                            >
                                                {comment.internal
                                                    ? 'Catatan internal'
                                                    : 'Komentar publik'}
                                            </TicketBadge>
                                            {comment.author && (
                                                <p className="mt-3 text-sm leading-5 font-medium">
                                                    {comment.author}
                                                </p>
                                            )}
                                            {comment.time && (
                                                <p className="text-sm leading-5 text-muted-foreground">
                                                    {formatDate(comment.time)}
                                                </p>
                                            )}
                                            <p className="mt-3 text-sm leading-6 whitespace-pre-line">
                                                {comment.body}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            )}

                            <form
                                onSubmit={submitReply}
                                className="mt-5 grid gap-4"
                            >
                                {ticket.permissions.internalNote && (
                                    <div className="grid gap-1">
                                        <Label
                                            htmlFor="reply-type"
                                            className={fieldLabel}
                                        >
                                            Jenis balasan
                                        </Label>
                                        <Select
                                            value={reply.data.type}
                                            onValueChange={(value) =>
                                                reply.setData('type', value)
                                            }
                                        >
                                            <SelectTrigger
                                                id="reply-type"
                                                className={`${control} w-full max-w-[300px]`}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="public">
                                                    Komentar publik
                                                </SelectItem>
                                                <SelectItem value="internal">
                                                    Catatan internal
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={reply.errors.type}
                                        />
                                    </div>
                                )}

                                <div className="grid gap-1">
                                    <Label
                                        htmlFor="reply-body"
                                        className={fieldLabel}
                                    >
                                        Balasan
                                    </Label>
                                    <textarea
                                        id="reply-body"
                                        value={reply.data.body}
                                        onChange={(event) =>
                                            reply.setData(
                                                'body',
                                                event.target.value,
                                            )
                                        }
                                        rows={3}
                                        required
                                        placeholder="Tulis balasan"
                                        aria-invalid={Boolean(
                                            reply.errors.body,
                                        )}
                                        className="w-full resize-y rounded-md border-0 bg-muted px-3 py-2.5 text-sm leading-5 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                    />
                                    <InputError message={reply.errors.body} />
                                </div>

                                <Button
                                    type="submit"
                                    disabled={reply.processing}
                                    className="h-11 justify-self-end rounded-md px-4"
                                >
                                    Kirim balasan
                                </Button>
                            </form>
                        </section>

                        <section className="rounded-2xl p-6 helpdesk-surface">
                            <h2 className={cardHeading}>Riwayat</h2>

                            {ticket.history.length === 0 ? (
                                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                                    Belum ada riwayat pada tiket ini.
                                </p>
                            ) : (
                                <ul className="mt-3 grid gap-3 text-sm leading-5">
                                    {ticket.history.map((entry, position) => (
                                        <li key={`history-${position}`}>
                                            <span className="font-mono text-muted-foreground">
                                                {formatDate(entry.time)}
                                            </span>
                                            {' · '}
                                            {entry.text}
                                            {entry.actor
                                                ? ` · ${entry.actor}`
                                                : ''}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <aside className="grid gap-4">
                        <section className="grid gap-4 rounded-2xl bg-info-bg p-6">
                            <div className="flex items-start justify-between gap-4">
                                <h2 className={cardHeading}>Informasi tiket</h2>
                                <TicketIcon
                                    aria-hidden="true"
                                    className="size-5 shrink-0 text-primary"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <TicketBadge tone={statusTone(ticket.status)}>
                                    {ticket.status}
                                </TicketBadge>
                                <TicketBadge
                                    tone={priorityTone(ticket.priority)}
                                >
                                    {ticket.priority}
                                </TicketBadge>
                                <TicketBadge tone={slaTone(ticket.slaLevel)}>
                                    {ticket.sla}
                                </TicketBadge>
                            </div>

                            <dl className="grid gap-1.5 text-sm leading-5">
                                {metadata.map(([label, value]) => (
                                    <div key={label} className="flex gap-1.5">
                                        <dt className="text-muted-foreground">
                                            {label}
                                            {' ·'}
                                        </dt>
                                        <dd className="font-medium">{value}</dd>
                                    </div>
                                ))}
                            </dl>

                            {ticket.fields.length > 0 && (
                                <dl className="grid gap-1.5 border-t border-current/10 pt-3 text-sm leading-5">
                                    {ticket.fields.map((field) => (
                                        <div
                                            key={field.key}
                                            className="grid gap-0.5"
                                        >
                                            <dt className="text-muted-foreground">
                                                {field.label}
                                            </dt>
                                            <dd className="font-medium whitespace-pre-line">
                                                {field.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </section>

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

                        {ticket.approvals.length > 0 && (
                            <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
                                <h2 className={cardHeading}>Approval</h2>

                                <ol className="grid gap-3">
                                    {ticket.approvals.map((approval) => (
                                        <li
                                            key={approval.id}
                                            className="grid gap-1"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-sm font-medium">
                                                    Langkah {approval.sequence}
                                                    {approval.division
                                                        ? ` · ${approval.division}`
                                                        : ''}
                                                </p>
                                                <TicketBadge
                                                    tone={approvalTone(
                                                        approval.status,
                                                    )}
                                                >
                                                    {approvalLabel(
                                                        approval.status,
                                                    )}
                                                </TicketBadge>
                                            </div>
                                            <p className="text-sm leading-5 text-muted-foreground">
                                                {approval.approver ??
                                                    'Belum ada approver'}
                                                {approval.decidedAt
                                                    ? ` · ${formatDate(approval.decidedAt)}`
                                                    : ''}
                                            </p>
                                            {approval.note && (
                                                <p className="text-sm leading-5">
                                                    {approval.note}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                </ol>

                                {ticket.permissions.approve && (
                                    <form
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            decide('approve');
                                        }}
                                        className="grid gap-3 border-t border-border pt-3"
                                    >
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor="approval-note"
                                                className={fieldLabel}
                                            >
                                                Catatan keputusan
                                            </Label>
                                            <textarea
                                                id="approval-note"
                                                value={approvalForm.data.note}
                                                onChange={(event) =>
                                                    approvalForm.setData(
                                                        'note',
                                                        event.target.value,
                                                    )
                                                }
                                                rows={3}
                                                placeholder="Catatan wajib saat menolak pengajuan"
                                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                                            />
                                            <InputError
                                                message={
                                                    approvalForm.errors.note
                                                }
                                            />
                                            <InputError
                                                message={
                                                    approvalForm.errors.decision
                                                }
                                            />
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="submit"
                                                disabled={
                                                    approvalForm.processing
                                                }
                                                className="h-11 rounded-md px-4"
                                            >
                                                Setujui
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                disabled={
                                                    approvalForm.processing
                                                }
                                                onClick={() => decide('reject')}
                                                className="h-11 rounded-md px-4"
                                            >
                                                Tolak
                                            </Button>
                                        </div>
                                    </form>
                                )}
                            </section>
                        )}

                        {ticket.purchaseItems.length > 0 && (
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
                        )}

                        {ticket.permissions.assign && (
                            <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
                                <h2 className={cardHeading}>Assignment</h2>

                                <form
                                    onSubmit={submitAssignment}
                                    className="grid gap-3"
                                >
                                    <div className="grid gap-1">
                                        <Label
                                            htmlFor="team_id"
                                            className={fieldLabel}
                                        >
                                            Tim
                                        </Label>
                                        <Select
                                            value={assignment.data.team_id}
                                            onValueChange={(value) =>
                                                assignment.setData(
                                                    'team_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="team_id"
                                                className={control}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Belum ditetapkan
                                                </SelectItem>
                                                {ticket.teams.map((team) => (
                                                    <SelectItem
                                                        key={team.value}
                                                        value={team.value}
                                                    >
                                                        {team.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={assignment.errors.team_id}
                                        />
                                    </div>

                                    <div className="grid gap-1">
                                        <Label
                                            htmlFor="assignee_id"
                                            className={fieldLabel}
                                        >
                                            Assignee
                                        </Label>
                                        <Select
                                            value={assignment.data.assignee_id}
                                            onValueChange={(value) =>
                                                assignment.setData(
                                                    'assignee_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="assignee_id"
                                                className={control}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Belum ditugaskan
                                                </SelectItem>
                                                {ticket.assignees.map(
                                                    (assignee) => (
                                                        <SelectItem
                                                            key={assignee.value}
                                                            value={
                                                                assignee.value
                                                            }
                                                        >
                                                            {assignee.label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={
                                                assignment.errors.assignee_id
                                            }
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="secondary"
                                        disabled={assignment.processing}
                                        className="h-11 justify-self-start rounded-md px-4"
                                    >
                                        Simpan assignment
                                    </Button>
                                </form>
                            </section>
                        )}

                        {ticket.permissions.update &&
                            ticket.statusOptions.length > 0 && (
                                <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
                                    <h2 className={cardHeading}>Ubah status</h2>
                                    <form
                                        onSubmit={submitStatus}
                                        className="grid gap-3"
                                    >
                                        <Select
                                            value={statusForm.data.status_id}
                                            onValueChange={(value) =>
                                                statusForm.setData(
                                                    'status_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                aria-label="Status tujuan"
                                                className={control}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {ticket.statusOptions.map(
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
                                            message={
                                                statusForm.errors.status_id
                                            }
                                        />
                                        <Button
                                            type="submit"
                                            disabled={statusForm.processing}
                                            className="h-11 justify-self-start rounded-md px-4"
                                        >
                                            Simpan status
                                        </Button>
                                    </form>
                                </section>
                            )}

                        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
                            <h2 className={cardHeading}>Tiket terkait</h2>

                            {ticket.parent === null &&
                            ticket.children.length === 0 &&
                            !ticket.permissions.link ? (
                                <p className="text-sm leading-5 text-muted-foreground">
                                    Belum ada tiket parent atau child.
                                </p>
                            ) : (
                                <div className="grid gap-3 text-sm leading-5">
                                    {ticket.parent && (
                                        <div className="grid gap-1">
                                            <p className="text-muted-foreground">
                                                Parent
                                            </p>
                                            <div className="flex items-start justify-between gap-2">
                                                <Link
                                                    href={show(
                                                        ticket.parent.code,
                                                    )}
                                                    className="text-primary hover:underline"
                                                >
                                                    <span className="font-mono">
                                                        {ticket.parent.code}
                                                    </span>
                                                    {' · '}
                                                    {ticket.parent.title}
                                                </Link>
                                                {ticket.permissions.link && (
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        onClick={unlinkParent}
                                                        className="h-8 shrink-0 rounded-md px-2 text-xs"
                                                    >
                                                        Lepas
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {ticket.children.length > 0 && (
                                        <div className="grid gap-1">
                                            <p className="text-muted-foreground">
                                                Child
                                            </p>
                                            <ul className="grid gap-1">
                                                {ticket.children.map(
                                                    (child) => (
                                                        <li key={child.code}>
                                                            <Link
                                                                href={show(
                                                                    child.code,
                                                                )}
                                                                className="text-primary hover:underline"
                                                            >
                                                                <span className="font-mono">
                                                                    {child.code}
                                                                </span>
                                                                {' · '}
                                                                {child.title}
                                                            </Link>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {ticket.permissions.link && (
                                <form
                                    onSubmit={submitParent}
                                    className="grid gap-2"
                                >
                                    <Label
                                        htmlFor="parent_code"
                                        className={fieldLabel}
                                    >
                                        Kode tiket parent
                                    </Label>
                                    <div className="flex flex-wrap gap-2">
                                        <Input
                                            id="parent_code"
                                            value={parentForm.data.parent_code}
                                            onChange={(event) =>
                                                parentForm.setData(
                                                    'parent_code',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="FAC-0001"
                                            className="h-11 w-full rounded-md font-mono text-sm md:max-w-[220px]"
                                        />
                                        <Button
                                            type="submit"
                                            variant="secondary"
                                            disabled={parentForm.processing}
                                            className="h-11 rounded-md px-4"
                                        >
                                            Tautkan
                                        </Button>
                                    </div>
                                    <InputError
                                        message={parentForm.errors.parent_code}
                                    />
                                </form>
                            )}
                        </section>

                        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
                            <h2 className={cardHeading}>Lampiran</h2>

                            {ticket.attachments.length === 0 ? (
                                <p className="text-sm leading-5 text-muted-foreground">
                                    Belum ada lampiran.
                                </p>
                            ) : (
                                <ul className="grid gap-2 text-sm leading-5">
                                    {ticket.attachments.map((attachment) => (
                                        <li key={attachment.id}>
                                            <a
                                                href={attachment.url}
                                                className="inline-flex items-center gap-2 text-primary hover:underline"
                                            >
                                                <Paperclip
                                                    aria-hidden="true"
                                                    className="size-4 shrink-0"
                                                />
                                                {attachment.name}
                                            </a>
                                            <span className="ml-6 text-muted-foreground">
                                                {attachment.size}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <form
                                onSubmit={submitAttachments}
                                className="grid gap-2"
                            >
                                <Label
                                    htmlFor="attachments"
                                    className={fieldLabel}
                                >
                                    Tambah lampiran
                                </Label>
                                <Input
                                    id="attachments"
                                    type="file"
                                    multiple
                                    accept=".png,.jpg,.jpeg,.pdf,.txt,.log"
                                    onChange={(event) =>
                                        attachmentForm.setData(
                                            'attachments',
                                            Array.from(
                                                event.target.files ?? [],
                                            ),
                                        )
                                    }
                                    className="h-11 rounded-md pt-2.5 text-sm"
                                />
                                <p className="text-sm leading-5 text-muted-foreground">
                                    PNG, JPG, PDF, TXT, atau LOG. Maksimal 5 MB
                                    per berkas, sampai 5 berkas.
                                </p>
                                <InputError
                                    message={attachmentForm.errors.attachments}
                                />
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    disabled={
                                        attachmentForm.processing ||
                                        attachmentForm.data.attachments
                                            .length === 0
                                    }
                                    className="h-11 justify-self-start rounded-md px-4"
                                >
                                    Unggah lampiran
                                </Button>
                            </form>
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
}

TicketShow.layout = {
    breadcrumbs: [
        { title: 'Tiket', href: index() },
        { title: 'Detail tiket', href: index() },
    ],
};
