import { Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';

type Props = {
    from: number;
    to: number;
    total: number;
    unit: string;
    previousHref: string | null;
    nextHref: string | null;
};

const pageButton = 'h-10 rounded-md px-3';

const disabledPage =
    'inline-flex h-10 items-center rounded-md px-3 text-sm text-muted-foreground';

export function ListPagination({
    from,
    to,
    total,
    unit,
    previousHref,
    nextHref,
}: Props) {
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
            <p className="text-sm leading-5 text-muted-foreground">
                Menampilkan {from}–{to} dari {total} {unit}
            </p>
            <div className="flex gap-2">
                {previousHref ? (
                    <Button variant="secondary" className={pageButton} asChild>
                        <Link href={previousHref} preserveScroll>
                            Sebelumnya
                        </Link>
                    </Button>
                ) : (
                    <span className={disabledPage}>Sebelumnya</span>
                )}
                {nextHref ? (
                    <Button variant="secondary" className={pageButton} asChild>
                        <Link href={nextHref} preserveScroll>
                            Berikutnya
                        </Link>
                    </Button>
                ) : (
                    <span className={disabledPage}>Berikutnya</span>
                )}
            </div>
        </footer>
    );
}
