<?php

namespace App\Http\Requests;

use App\Models\Company;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertAppTranslations extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = request()->user();
        return !is_null($user);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $request = request();
        // dd($request->all());
        $user = $request->user();
        return [
            'company_id' => [
                Rule::requiredIf(function() use ($request, $user) {
                    if($user->isAdminOrDemo())
                        return true;   
                    else if($user->isAgent()) {
                        $companyIds = Company::where('creator_id', $user->id)->pluck('id')->toArray();
                        return $request->filled('company_id') &&
                            in_array($user->company_id, $companyIds);
                    }
                    else return $request->input('company_id') === true &&
                        $user->company_id == $request->input('company_id');
                }),
                'exists:companies,id'
            ],
            'translations.*.type'           => ['required_without:type', 'nullable', Rule::anyof([['string'], ['numeric']])],
            'translations.*.language_id'    => 'required|exists:languages,id',
            'translations.*.key'            => 'required|string|max:30',
            'translations.*.fallback'       => 'required|string|max:65535',
            'translations.*.translation'    => 'required|string|max:65535',
        ];
    }
}
