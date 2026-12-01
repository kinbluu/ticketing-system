<?php

namespace App\Enums;

enum AssetStatus: string
{
    case Active = 'active';
    case InRepair = 'in_repair';
    case Damaged = 'damaged';
    case OnLoan = 'on_loan';
    case WrittenOff = 'written_off';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Aktif',
            self::InRepair => 'Dalam Perbaikan',
            self::Damaged => 'Rusak',
            self::OnLoan => 'Dipinjam',
            self::WrittenOff => 'Dihapusbukukan',
        };
    }
}
