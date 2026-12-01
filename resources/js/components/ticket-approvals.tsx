import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketApprovalController from '@/actions/App/Http/Controllers/TicketApprovalController';
import InputError from '@/components/input-error';
import { TicketBadge } from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/format';
import type { TicketDetail, TicketTone } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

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

export function TicketApprovals({ ticket }: Props) {
    const approvalForm = useForm({ decision: 'approve', note: '' });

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

    if (ticket.approvals.length === 0) {
        return null;
    }

    return (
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
    );
}
