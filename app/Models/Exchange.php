<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property Carbon $event_date
 * @property string $amount
 * @property bool $host_participates
 * @property Carbon|null $drawn_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Exchange extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'event_date',
        'amount',
        'host_participates',
    ];

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
            'amount' => 'decimal:2',
            'host_participates' => 'boolean',
            'drawn_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<Participant, $this>
     */
    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    /**
     * @return HasMany<Exclusion, $this>
     */
    public function exclusions(): HasMany
    {
        return $this->hasMany(Exclusion::class);
    }

    public function isDrawn(): bool
    {
        return $this->drawn_at !== null;
    }
}
