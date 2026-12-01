import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { TicketField } from '@/types/tickets';

type Props = {
    fields: TicketField[];
    legend: string;
    values: Record<string, string>;
    errors: Record<string, string>;
    onChange: (key: string, value: string) => void;
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const textareaControl =
    'w-full rounded-md border-0 bg-muted px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/**
 * Inputs configured per Ticket Type. The control matches the configured input
 * type, so one field can be a select, a textarea, or a typed input.
 */
export function TicketTypeFields({
    fields,
    legend,
    values,
    errors,
    onChange,
}: Props) {
    return (
        <fieldset className="grid gap-4">
            <legend className="text-sm leading-5 font-medium">{legend}</legend>

            {fields.map((field) => {
                const value = values[field.key] ?? '';
                const error = errors[`data.${field.key}`];

                return (
                    <div key={field.key} className="grid gap-1">
                        <Label
                            htmlFor={`field-${field.key}`}
                            className={fieldLabel}
                        >
                            {field.label}
                            {field.required && (
                                <span aria-hidden="true" className="text-danger">
                                    {' *'}
                                </span>
                            )}
                        </Label>

                        {field.inputType === 'select' ? (
                            <Select
                                value={value}
                                onValueChange={(next) =>
                                    onChange(field.key, next)
                                }
                            >
                                <SelectTrigger
                                    id={`field-${field.key}`}
                                    className={selectControl}
                                    aria-required={field.required}
                                >
                                    <SelectValue placeholder="Pilih nilai" />
                                </SelectTrigger>
                                <SelectContent>
                                    {field.options.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : field.inputType === 'textarea' ? (
                            <textarea
                                id={`field-${field.key}`}
                                value={value}
                                onChange={(event) =>
                                    onChange(field.key, event.target.value)
                                }
                                rows={4}
                                required={field.required}
                                aria-invalid={Boolean(error)}
                                className={textareaControl}
                            />
                        ) : (
                            <Input
                                id={`field-${field.key}`}
                                type={
                                    field.inputType === 'number'
                                        ? 'number'
                                        : field.inputType === 'date'
                                          ? 'date'
                                          : 'text'
                                }
                                value={value}
                                onChange={(event) =>
                                    onChange(field.key, event.target.value)
                                }
                                required={field.required}
                                aria-invalid={Boolean(error)}
                                className={inputControl}
                            />
                        )}

                        <InputError message={error} />
                    </div>
                );
            })}
        </fieldset>
    );
}
