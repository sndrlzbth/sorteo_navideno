<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Exclusion extends Model
{
    protected $fillable = [
        'exchange_id',
        'participant_one_id',
        'participant_two_id',
    ];

    public function exchange(): BelongsTo
    {
        return $this->belongsTo(Exchange::class);
    }

    public function participantOne(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'participant_one_id');
    }

    public function participantTwo(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'participant_two_id');
    }
}
