<?php

namespace App\Http\Controllers;

use App\Http\Requests\AppSettingsEditRequest;
use App\Http\Responses\CreateResponse;
use App\Http\Responses\EditResponse;
use App\Models\AppSettings;
use Cache;
use Illuminate\Http\Request;
use Response;

class AppSettingsController extends Controller
{
    public function update(AppSettingsEditRequest $request)
    {
        // dd($request->except('_token'));
        foreach($request->except('_token') as $key => $value) {
            AppSettings::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget('app_settings');

        return new EditResponse('Settings updated successfully', ['settings' => config('settings')]);
    }

    public function all(Request $r)
    {
        $user = auth('sanctum')->user();
        if($user && !$user->isAdminOrDemo())
            return [];

        return Response::json(['settings' => config('settings')]);
    }

    public function updateAdminPanelLanguage(Request $r)
    {
        
    }

}
