<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $exchange_id
 * @property string $name
 * @property string $phone
 * @property bool $is_host
 * @property string|null $wishlist
 * @property string $token
 * @property int|null $assigned_to_id
 * @property string|null $access_code
 * @property Carbon|null $assignment_viewed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Participant extends Model
{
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

    /**
     * @return BelongsTo<Exchange, $this>
     */
    public function exchange(): BelongsTo
    {
        return $this->belongsTo(Exchange::class);
    }

    /**
     * @return BelongsTo<Participant, $this>
     */
    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'assigned_to_id');
    }

    public function whatsappPhone(): string
    {
        return preg_replace('/\D+/', '', $this->phone);
    }

    public function hasViewedAssignment(): bool
    {
        return $this->assignment_viewed_at !== null;
    }
}
