<?php

namespace App\Http\Requests\Organizations;

use App\Concerns\ProfileValidationRules;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class OrganizationUserRequest extends FormRequest
{
    use ProfileValidationRules;

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower($this->input('email'))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->route('user');
        $userId = $user instanceof User ? $user->id : null;

        return [
            ...$this->profileRules($userId),
            'role' => ['required', Rule::in([UserRole::ClientAdmin->value, UserRole::Usher->value])],
            'password' => [$userId === null ? 'required' : 'nullable', 'string', Password::default()],
            'is_active' => [$userId === null ? 'sometimes' : 'required', 'boolean'],
        ];
    }
}
