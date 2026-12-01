<?php

namespace App\Enums;

enum TicketCommentType: string
{
    case Public = 'public';
    case Internal = 'internal';
}
