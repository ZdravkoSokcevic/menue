<?php

use App\Models\Company;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});


// Broadcast::channel('new_order', )
Broadcast::routes(['middleware' => ['api', 'auth:sanctum']]);

Broadcast::channel('new_order.{companyId}', function(User $user, $companyId) {
    Log::info('new_order channel auth', ['id' => $user->id, 'isAdmin' => $user->isAdminOrDemo()]);
    if($user->isAdminOrDemo())
        return true;
    else if($user->isAgent()) {
        $agentCompanyIds = Company::where('creator_id', $user->id)->pluck('id')->toArray();
        return in_array($companyId, $agentCompanyIds);
    }else {
        return (string) $user->company()->id === (string) $companyId;
    }
    return false;
});