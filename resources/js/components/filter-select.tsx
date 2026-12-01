import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Option = {
    value: string;
    label: string;
};

type Props = {
    id: string;
    label: string;
    allLabel: string;
    value: string;
    options: Option[];
    onChange: (value: string) => void;
};

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

/**
 * Labelled filter dropdown. The empty value means "no filter" and is offered
 * as an explicit "semua" option.
 */
export function FilterSelect({
    id,
    label,
    allLabel,
    value,
    options,
    onChange,
}: Props) {
    return (
        <div className="grid gap-1">
            <label htmlFor={id} className={mutedLabel}>
                {label}
            </label>
            <Select
                value={value || 'all'}
                onValueChange={(next) => onChange(next === 'all' ? '' : next)}
            >
                <SelectTrigger
                    id={id}
                    className="h-11 w-full rounded-md bg-card px-3"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">{allLabel}</SelectItem>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
