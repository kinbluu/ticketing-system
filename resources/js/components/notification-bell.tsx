import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

type NotificationRow = {
    id: string;
    kind: string;
    title: string;
    message: string;
    url: string | null;
    read: boolean;
    time: string | null;
};

type NotificationPayload = {
    notifications: NotificationRow[];
    unread: number;
};

/**
 * Notifikasi in-app dimuat terpisah dari props halaman dan diperbarui lewat
 * polling ringan (UI-03, NTF-01).
 */
async function loadNotifications(): Promise<NotificationPayload> {
    const response = await fetch('/notifications', {
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        throw new Error('Gagal memuat notifikasi.');
    }

    return (await response.json()) as NotificationPayload;
}

async function markAllRead(): Promise<void> {
    const token = decodeURIComponent(
        document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '',
    );

    const response = await fetch('/notifications/read', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'X-XSRF-TOKEN': token,
        },
    });

    if (!response.ok) {
        throw new Error('Gagal menandai notifikasi.');
    }
}

export function NotificationBell() {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);

    const { data, isLoading, isError } = useQuery({
        queryKey: ['notifications'],
        queryFn: loadNotifications,
        refetchInterval: 30000,
    });

    const readAll = useMutation({
        mutationFn: markAllRead,
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const unread = data?.unread ?? 0;
    const formatter = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <div className="relative ml-auto">
            <button
                type="button"
                aria-label={
                    unread > 0
                        ? `Notifikasi, ${unread} belum dibaca`
                        : 'Notifikasi'
                }
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="relative flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground md:size-9"
            >
                <Bell aria-hidden="true" className="size-4" />
                {unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute top-full right-0 z-20 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-border p-3 helpdesk-surface">
                    <div className="flex items-center justify-between gap-2 pb-2">
                        <p className="text-sm font-semibold">Notifikasi</p>
                        {unread > 0 && (
                            <button
                                type="button"
                                onClick={() => readAll.mutate()}
                                disabled={readAll.isPending}
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                Tandai dibaca
                            </button>
                        )}
                    </div>

                    {isLoading ? (
                        <p className="px-1 py-3 text-sm text-muted-foreground">
                            Memuat notifikasi…
                        </p>
                    ) : isError ? (
                        <p className="px-1 py-3 text-sm text-muted-foreground">
                            Notifikasi tidak dapat dimuat.
                        </p>
                    ) : data === undefined ||
                      data.notifications.length === 0 ? (
                        <p className="px-1 py-3 text-sm text-muted-foreground">
                            Belum ada notifikasi.
                        </p>
                    ) : (
                        <ul className="grid max-h-[60svh] gap-1 overflow-y-auto">
                            {data.notifications.map((notification) => (
                                <li key={notification.id}>
                                    <a
                                        href={notification.url ?? '#'}
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'grid gap-0.5 rounded-xl px-2 py-2 hover:bg-muted',
                                            !notification.read &&
                                                'bg-accent/40',
                                        )}
                                    >
                                        <span className="text-sm leading-5 font-medium">
                                            {notification.title}
                                        </span>
                                        <span className="text-sm leading-5 text-muted-foreground">
                                            {notification.message}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {notification.time
                                                ? formatter.format(
                                                      new Date(
                                                          notification.time,
                                                      ),
                                                  )
                                                : ''}
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
