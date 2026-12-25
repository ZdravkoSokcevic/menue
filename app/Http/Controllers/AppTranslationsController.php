<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpsertAppTranslations;
use App\Http\Responses\CreateResponse;
use App\Http\Responses\EditResponse;
use App\Models\AppTranslations;
use App\Models\Company;
use App\Models\Language;
use DB;
use Illuminate\Http\Request;
use App\Support\RequestLanguage;

class AppTranslationsController extends Controller
{
    public function upsertTranslations(UpsertAppTranslations $r)
    {
        $company_id = '';
        if($r->filled('company_id')) {
            $company = Company::find($r->input('company_id'));
            if($company)
                $company_id = $company->id;
        }

        // iterate over translations, and if key exists, just update,
        // and if not, simply create new row
        // Approach only one query, collect all data into a array
        // First collect all keys into an array
        $upsertData = [];
        foreach($r->input('translations') as $translation)
        {
            $rowData = $translation;
            $language_id = $translation['language_id'];
            // dd($r->all());
            $singleRowData = [
                'company_id'    => $company_id,
                'key'           => $translation['key'],
                'language_id'   => $language_id,
                'type'          => $r->filled('type') ? $r->input('type') : $translation['type'],
                'fallback'      => $translation['fallback'],
                'translation'   => $translation['translation']
            ];

            $upsertData[] = $singleRowData;
        }

        try {
            $affected = AppTranslations::upsert(
                $upsertData, 
                ['company_id', 'key', 'language_id', 'type'], ['fallback', 'translation']);
            // dd([
            //     'affected' => $affected,
            //     'data'  => $upsertData,
            //     'queries' => DB::getQueryLog(),
            //     'indexes'   => DB::select('SHOW INDEX FROM app_translations')
            // ]);
        }catch(\Throwable $e) {
            report($e);
            return new EditResponse(false, 'Could not edit translations!');
        }

        $translations = AppTranslations::where('type', $r->input('type'))
            ->when(
                $company_id,
                fn ($q) => $q->where('company_id', $company_id),
                fn ($q) => $q->whereNull('company_id')
            )
            ->get();
        return new EditResponse(true,  [ 'success' => true,'translations' => $translations]);
    }

    // 0 - admin, 1 - app, 2 - website
    // This is used for app
    public function getTranslations(Request $r, $code='')
    {
        $lang = ($r->query('lang') ? $r->query('lang') : $r->header('X-Language'));
        $company_id = $r->query('company_id');
        $translationsQuery = AppTranslations::with('language')
            ->where('type', 1)
            ->select(['key', 'fallback', 'translation', 'language_id', 'company_id', 'type']);

        if(!is_null($company_id))
            $translationsQuery->where('company_id', $company_id);

        if(!is_null($lang)) {
            // try to find by language code
            $language = Language::where('code', $lang)->first();
            if(!is_null($language))
                $translationsQuery->where('language_id', $language->id);
        }
            
            


        $translations = $translationsQuery->get();
        // if(!is_null($lang))

        return response()->json(['translations' => $translations]);

        // dd($translations);
    }

    // USED FOR EDIT TRANSLATIONS
    public function getAllAdminTranslations(Request $r, $type=0)
    {
        $user = $r->user();
        $lang = ($r->query('lang') ? $r->query('lang') : $r->header('X-Language'));
        $default_language =  $user->getDefaultLanguage();
        $language = !isset($lang) ? $default_language : $lang;
        $company_id = $r->query('company_id');
        $translationsQuery = AppTranslations::with('language')
            ->select(['key', 'fallback', 'translation', 'language_id', 'company_id', 'type']);

        if(!is_null($company_id))
            $translationsQuery->where('company_id', $company_id);

        $translations = $translationsQuery->get();
        // if(!is_null($lang))

        return response()->json(['translations' => $translations]);

    }

    // This is used for admin panel reading translations
    public function getAdminTranslations(Request $r, $type=0)
    {
        $user = $r->user();
        $lang = ($r->query('lang') ? $r->query('lang') : $r->header('X-Language'));
        $default_language =  $user->getDefaultLanguage();
        $language = !isset($lang) ? $default_language : $lang;
        $company_id = $r->query('company_id');
        $translationsQuery = AppTranslations::with('language')
            ->where('type', $type)
            ->select(['key', 'fallback', 'translation', 'language_id', 'company_id', 'type']);

        if(!is_null($company_id))
            $translationsQuery->where('company_id', $company_id);

        if(!is_null($language)) {
            // try to find by language code
            $lang = Language::where('code', $language)->first();
            // dd($lang);
            if(!is_null($lang))
                $translationsQuery->where('language_id', $lang->id);
        }
            
            


        $translations = $translationsQuery->get();
        // if(!is_null($lang))

        return response()->json(['translations' => $translations]);

    }
}
