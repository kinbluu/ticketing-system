import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketAssignmentController from '@/actions/App/Http/Controllers/TicketAssignmentController';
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
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketAssignment({ ticket }: Props) {
    const assignment = useForm({
        team_id: ticket.teamId ? String(ticket.teamId) : 'none',
        assignee_id: ticket.assigneeId ? String(ticket.assigneeId) : 'none',
    });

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

    if (!ticket.permissions.assign) {
        return null;
    }

    return (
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
    );
}
