<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Satu kelas untuk seluruh peristiwa tiket: kanal in-app (database) dan email
 * dikirim lewat antrean (NTF-01).
 */
class TicketNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly string $kind,
        public readonly string $ticketCode,
        public readonly string $title,
        public readonly string $message,
        public readonly bool $internal = false,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'kind' => $this->kind,
            'ticket' => $this->ticketCode,
            'title' => $this->title,
            'message' => $this->message,
            'internal' => $this->internal,
            'url' => route('tickets.show', $this->ticketCode),
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title)
            ->line($this->message)
            ->action('Buka tiket', route('tickets.show', $this->ticketCode));
    }
}
