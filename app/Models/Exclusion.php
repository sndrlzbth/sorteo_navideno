<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $exchange_id
 * @property int $participant_one_id
 * @property int $participant_two_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Exclusion extends Model
{
    protected $fillable = [
        'exchange_id',
        'participant_one_id',
        'participant_two_id',
    ];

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
    public function participantOne(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'participant_one_id');
    }

    /**
     * @return BelongsTo<Participant, $this>
     */
    public function participantTwo(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'participant_two_id');
    }
}
