<?php

namespace App\Http\Controllers;

use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    private const int PAGE_SIZE = 3;

    /** @var array<int, string> */
    private const array STATUSES = ['Pending', 'In Progress', 'Dikerjakan', 'Approval', 'Selesai'];

    /** @var array<int, string> */
    private const array PRIORITIES = ['Tinggi', 'Sedang', 'Rendah'];

    /** @var array<int, string> */
    private const array TEAMS = ['Dukungan TI', 'Fasilitas', 'Pengadaan'];

    public function index(Request $request): Response
    {
        $user = $request->user();

        $filters = [
            'search' => trim((string) $request->query('search', '')),
            'status' => (string) $request->query('status', ''),
            'priority' => (string) $request->query('priority', ''),
            'team' => (string) $request->query('team', ''),
        ];

        $scope = (string) $request->query('scope', '') === 'mine' ? 'mine' : 'all';

        $tickets = array_values(array_filter(
            $this->tickets($user),
            fn (array $ticket): bool => $this->matches($ticket, $filters, $scope, $user),
        ));

        $total = count($tickets);
        $lastPage = max(1, (int) ceil($total / self::PAGE_SIZE));
        $page = min($lastPage, max(1, (int) $request->query('page', 1)));
        $offset = ($page - 1) * self::PAGE_SIZE;

        $query = array_filter($filters, fn (string $value): bool => $value !== '');

        if ($scope === 'mine') {
            $query['scope'] = 'mine';
        }

        return Inertia::render('tickets/index', [
            'tickets' => array_slice($tickets, $offset, self::PAGE_SIZE),
            'filters' => $filters,
            'scope' => $scope,
            'options' => [
                'statuses' => self::STATUSES,
                'priorities' => self::PRIORITIES,
                'teams' => self::TEAMS,
            ],
            'pagination' => [
                'from' => $total === 0 ? 0 : $offset + 1,
                'to' => $total === 0 ? 0 : $offset + min(self::PAGE_SIZE, $total - $offset),
                'total' => $total,
                'previousHref' => $page > 1 ? route('tickets.index', $query + ['page' => $page - 1]) : null,
                'nextHref' => $page < $lastPage ? route('tickets.index', $query + ['page' => $page + 1]) : null,
            ],
        ]);
    }

    public function show(Request $request, string $code): Response
    {
        $ticket = $this->find($code, $request->user());

        abort_if($ticket === null, 404);

        $thread = $this->thread($code);

        return Inertia::render('tickets/show', [
            'ticket' => [
                ...$ticket,
                'status' => $thread['status'] ?? $ticket['status'],
                'comments' => $thread['comments'],
                'history' => $thread['history'],
                'attachments' => $thread['attachments'],
                'statusOptions' => self::STATUSES,
            ],
        ]);
    }

    public function reply(Request $request, string $code): RedirectResponse
    {
        $ticket = $this->find($code, $request->user());

        abort_if($ticket === null, 404);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
            'visibility' => ['required', Rule::in(['public', 'internal'])],
        ]);

        $thread = $this->thread($code);
        $thread['comments'][] = [
            'internal' => $validated['visibility'] === 'internal',
            'author' => $request->user()->name,
            'time' => $this->formatTime(now()),
            'body' => (string) $validated['body'],
        ];

        session()->put("helpdesk.tickets.{$code}", $thread);

        return back();
    }

    public function updateStatus(Request $request, string $code): RedirectResponse
    {
        $ticket = $this->find($code, $request->user());

        abort_if($ticket === null, 404);

        $validated = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
        ]);

        $next = (string) $validated['status'];
        $thread = $this->thread($code);
        $current = $thread['status'] ?? $ticket['status'];

        if ($current !== $next) {
            $thread['history'][] = [
                'time' => now()->format('H.i'),
                'text' => "Status berubah dari {$current} ke {$next}.",
            ];
            $thread['status'] = $next;

            session()->put("helpdesk.tickets.{$code}", $thread);
        }

        return back();
    }

    /**
     * Sample ticket rows, replaced by the ticket schema in fase 2.
     *
     * @return array<int, array{code: string, title: string, type: string, team: string, assignee: string|null, requester: string, status: string, priority: string, sla: string, slaLevel: string}>
     */
    private function tickets(User $user): array
    {
        return [
            [
                'code' => 'HD-0104',
                'title' => 'Portal gudang gagal masuk',
                'type' => 'Bug / Issue',
                'team' => 'Dukungan TI',
                'assignee' => $user->name,
                'requester' => $user->name,
                'status' => 'In Progress',
                'priority' => 'Tinggi',
                'sla' => '45 menit lagi',
                'slaLevel' => 'soon',
            ],
            [
                'code' => 'HD-0103',
                'title' => 'Lampu ruang rapat padam',
                'type' => 'Sarana & Prasarana',
                'team' => 'Fasilitas',
                'assignee' => 'Arif Nugraha',
                'requester' => 'Maya Kartika',
                'status' => 'Dikerjakan',
                'priority' => 'Tinggi',
                'sla' => 'Lewat 20 menit',
                'slaLevel' => 'overdue',
            ],
            [
                'code' => 'HD-0102',
                'title' => 'Pengadaan scanner gudang',
                'type' => 'Purchase',
                'team' => 'Pengadaan',
                'assignee' => null,
                'requester' => 'Yusuf Maulana',
                'status' => 'Approval',
                'priority' => 'Sedang',
                'sla' => 'Besok, 14.00',
                'slaLevel' => 'calm',
            ],
            [
                'code' => 'HD-0101',
                'title' => 'Printer lantai 3 macet',
                'type' => 'Bug / Issue',
                'team' => 'Dukungan TI',
                'assignee' => 'Sari Nirmala',
                'requester' => 'Dimas Prakoso',
                'status' => 'Dikerjakan',
                'priority' => 'Sedang',
                'sla' => '2 jam lagi',
                'slaLevel' => 'soon',
            ],
            [
                'code' => 'HD-0100',
                'title' => 'Pengajuan kursi ergonomis',
                'type' => 'Purchase',
                'team' => 'Pengadaan',
                'assignee' => $user->name,
                'requester' => $user->name,
                'status' => 'Selesai',
                'priority' => 'Rendah',
                'sla' => 'Selesai',
                'slaLevel' => 'calm',
            ],
            [
                'code' => 'HD-0099',
                'title' => 'Akses VPN terputus',
                'type' => 'Bug / Issue',
                'team' => 'Dukungan TI',
                'assignee' => null,
                'requester' => 'Rizky Ananda',
                'status' => 'Pending',
                'priority' => 'Tinggi',
                'sla' => 'Lewat 2 hari',
                'slaLevel' => 'overdue',
            ],
        ];
    }

    /**
     * @param  array{code: string, title: string, type: string, team: string, assignee: string|null, requester: string, status: string, priority: string, sla: string, slaLevel: string}  $ticket
     * @param  array{search: string, status: string, priority: string, team: string}  $filters
     */
    private function matches(array $ticket, array $filters, string $scope, User $user): bool
    {
        if ($scope === 'mine' && $ticket['assignee'] !== $user->name) {
            return false;
        }

        if ($filters['status'] !== '' && $ticket['status'] !== $filters['status']) {
            return false;
        }

        if ($filters['priority'] !== '' && $ticket['priority'] !== $filters['priority']) {
            return false;
        }

        if ($filters['team'] !== '' && $ticket['team'] !== $filters['team']) {
            return false;
        }

        if ($filters['search'] !== '') {
            $haystack = "{$ticket['code']} {$ticket['title']}";

            if (mb_stripos($haystack, $filters['search']) === false) {
                return false;
            }
        }

        return true;
    }

    /**
     * @return array{code: string, title: string, type: string, team: string, assignee: string|null, requester: string, status: string, priority: string, sla: string, slaLevel: string}|null
     */
    private function find(string $code, User $user): ?array
    {
        foreach ($this->tickets($user) as $ticket) {
            if ($ticket['code'] === $code) {
                return $ticket;
            }
        }

        return null;
    }

    /**
     * Conversation state for one ticket, kept in the session while the ticket
     * module has no database source.
     *
     * @return array{comments: array<int, array{internal: bool, author: string|null, time: string|null, body: string}>, history: array<int, array{time: string, text: string}>, attachments: array<int, string>, status?: string}
     */
    private function thread(string $code): array
    {
        $default = $this->threads()[$code] ?? ['comments' => [], 'history' => [], 'attachments' => []];

        /** @var array{comments?: array<int, array{internal: bool, author: string|null, time: string|null, body: string}>, history?: array<int, array{time: string, text: string}>, attachments?: array<int, string>, status?: string} $stored */
        $stored = session()->get("helpdesk.tickets.{$code}", []);

        return array_merge($default, $stored);
    }

    /**
     * @return array<string, array{comments: array<int, array{internal: bool, author: string|null, time: string|null, body: string}>, history: array<int, array{time: string, text: string}>, attachments: array<int, string>}>
     */
    private function threads(): array
    {
        return [
            'HD-0104' => [
                'comments' => [
                    [
                        'internal' => false,
                        'author' => 'Test User',
                        'time' => '18 Mei 2026 · 09.10',
                        'body' => 'Portal mengembalikan saya ke halaman masuk setelah memasukkan kata sandi.',
                    ],
                    [
                        'internal' => true,
                        'author' => null,
                        'time' => null,
                        'body' => 'Tim Dukungan TI mencoba mereproduksi kendala pada dua akun uji.',
                    ],
                ],
                'history' => [
                    [
                        'time' => '10.05',
                        'text' => 'Status berubah dari Open ke In Progress.',
                    ],
                ],
                'attachments' => ['kendala-portal.png'],
            ],
            'HD-0103' => [
                'comments' => [
                    [
                        'internal' => false,
                        'author' => 'Maya Kartika',
                        'time' => '17 Mei 2026 · 15.40',
                        'body' => 'Lampu ruang rapat utama padam sejak pagi, saklar sudah dicoba dua kali.',
                    ],
                ],
                'history' => [],
                'attachments' => [],
            ],
            'HD-0102' => [
                'comments' => [],
                'history' => [],
                'attachments' => [],
            ],
            'HD-0101' => [
                'comments' => [],
                'history' => [],
                'attachments' => [],
            ],
            'HD-0100' => [
                'comments' => [],
                'history' => [],
                'attachments' => [],
            ],
            'HD-0099' => [
                'comments' => [],
                'history' => [],
                'attachments' => [],
            ],
        ];
    }

    private function formatTime(CarbonInterface $time): string
    {
        $months = [
            1 => 'Januari',
            'Februari',
            'Maret',
            'April',
            'Mei',
            'Juni',
            'Juli',
            'Agustus',
            'September',
            'Oktober',
            'November',
            'Desember',
        ];

        return sprintf('%d %s %d · %s', $time->day, $months[$time->month], $time->year, $time->format('H.i'));
    }
}
