import { Input } from '@/components/ui/input';

type Props = {
    id: string;
    label: string;
    placeholder: string;
    defaultValue: string;
    onChange: (search: string) => void;
};

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

export function SearchField({
    id,
    label,
    placeholder,
    defaultValue,
    onChange,
}: Props) {
    return (
        <div className="grid gap-1">
            <label htmlFor={id} className={mutedLabel}>
                {label}
            </label>
            <Input
                id={id}
                type="search"
                defaultValue={defaultValue}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className="h-11 rounded-md md:text-sm"
            />
        </div>
    );
}
