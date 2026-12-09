<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Participant extends Model
{
    use HasFactory;

    protected $fillable = [
        'exchange_id',
        'name',
        'phone',
        'is_host',
        'wishlist',
        'assigned_to_id',
    ];

    protected function casts(): array
    {
        return [
            'is_host' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Participant $participant) {
            $participant->token ??= Str::random(32);
        });
    }

    public function exchange(): BelongsTo
    {
        return $this->belongsTo(Exchange::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'assigned_to_id');
    }

    public function whatsappPhone(): string
    {
        return preg_replace('/\D+/', '', $this->phone);
    }
}
