<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreExchangeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'event_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0'],
            'host_participates' => ['required', 'boolean'],
            'host_phone' => ['required_if:host_participates,true', 'nullable', 'string', 'max:30'],
        ];
    }
}
