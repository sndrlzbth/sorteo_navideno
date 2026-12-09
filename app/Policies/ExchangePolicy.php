<?php

namespace App\Policies;

use App\Models\Exchange;
use App\Models\User;

class ExchangePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Exchange $exchange): bool
    {
        return $user->id === $exchange->user_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Exchange $exchange): bool
    {
        return $user->id === $exchange->user_id;
    }

    public function delete(User $user, Exchange $exchange): bool
    {
        return $user->id === $exchange->user_id;
    }
}
