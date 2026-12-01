<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Agent = 'agent';
    case Approver = 'approver';
    case Requester = 'requester';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Agent => 'Staf/Agent',
            self::Approver => 'Approver',
            self::Requester => 'Requester',
        };
    }
}
