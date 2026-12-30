<?php
	// use Response;
	// /api ROUTES
	// namespace App\Http\Controllers;
	// use App\Http\Controllers\CompaniesController;
	use App\Http\Controllers\UsersController;
	// use Route;
		Route::get('/strange', function() {
			return Response::json([
				'message' => 'strange'
			]);
		});
		Route::get('/', function () {
			return Response::json([
				'message' => 'Api routes'
			]);
		});

		$baseDomain = parse_url(config('app.url'), PHP_URL_HOST);
		// dd(config('app.url'));

		// API ROUTES
		Route::domain('app.' . $baseDomain)->group(function() {
			Route::post('/login', '\App\Http\Controllers\UsersController@login');
	
			Route::get('/test_free', function() {
				dd('Middleware free route');
			});


			Route::get('/settings', '\App\Http\Controllers\AppSettingsController@all');
			
			// ORDERS ROUTES
			Route::post('/orders/create', '\App\Http\Controllers\OrderController@create');
			Route::post('/order/edit/:slug', '\App\Http\Controllers\OrderController@edit');
			Route::get('/orders/status/{slug}', 'App\Http\Controllers\OrderController@checkStatus');
	
			Route::post('/companies/create', '\App\Http\Controllers\CompaniesController@create');
			Route::post('/companies/edit/{id}', [\App\Http\Controllers\CompaniesController::class , 'edit']);
			Route::get('/app_translations/{code?}', '\App\Http\Controllers\AppTranslationsController@getTranslations');
			
			Route::middleware(['auth:sanctum'])->group(function($router) {

				Route::get('/app_version', function() {
					return Response::json(['version' => config('app.version')]);
				});
	
				// logout
				Route::get('/logout', '\App\Http\Controllers\UsersController@logout');

				// APP SETTINGS UPDATE
				Route::post('/settings', '\App\Http\Controllers\AppSettingsController@update');

				Route::post('/app_translations', '\App\Http\Controllers\AppTranslationsController@upsertTranslations');
				Route::get('/app_translations_admin/{type?}', '\App\Http\Controllers\AppTranslationsController@getAdminTranslations');
				Route::get('/app_all_admin_translations', '\App\Http\Controllers\AppTranslationsController@getAllAdminTranslations');
				// Companies routes
				Route::get('/companies/delete/{id}', '\App\Http\Controllers\CompaniesController@delete');
				Route::get('/companies/all', '\App\Http\Controllers\CompaniesController@all');

				// Switch company context
				Route::post('/companies/switch', '\App\Http\Controllers\CompaniesController@switchCompany');
				Route::get('/companies/switch_back', '\App\Http\Controllers\CompaniesController@switchCompanyBack');

				// Company settings
				Route::get('/company/settings', '\App\Http\Controllers\CompaniesController@getSettings');
				Route::post('/company/settings', '\App\Http\Controllers\CompaniesController@saveSettings');
				
				// Menu routes
				Route::get('/menu', '\App\Http\Controllers\MenuController@get');
				Route::post('/menu/create', '\App\Http\Controllers\MenuController@insert');
				Route::post('/menu/edit/{id}', '\App\Http\Controllers\MenuController@edit');
				Route::get('/menu/delete/{id}', '\App\Http\Controllers\MenuController@delete');
	
				// Discount routes
				Route::post('/discounts/create', '\App\Http\Controllers\DiscountController@insert');
				Route::get('/discounts', '\App\Http\Controllers\DiscountController@get');
				Route::post('/discounts/edit/{id}', '\App\Http\Controllers\DiscountController@edit');
				Route::get('/discounts/delete/{id}', '\App\Http\Controllers\DiscountController@delete');
	
				// Combo routes
				Route::post('/combos/create', '\App\Http\Controllers\CombosController@insert');
				Route::get('/combos', '\App\Http\Controllers\CombosController@get');
				Route::post('/combos/edit/{id}', '\App\Http\Controllers\CombosController@edit');
				Route::get('/combos/delete/{id}', '\App\Http\Controllers\CombosController@delete');
	
				// Categories routes
				Route::get('/categories', '\App\Http\Controllers\CategoriesController@get');
				Route::post('/categories/create', '\App\Http\Controllers\CategoriesController@insert');
				Route::post('/categories/edit/{id}', '\App\Http\Controllers\CategoriesController@edit');
				Route::get('/categories/delete/{id}', '\App\Http\Controllers\CategoriesController@delete');
	
				// Licenses rotes
				Route::get('/licenses', '\App\Http\Controllers\LicensesController@get');
				Route::post('/licenses/create', '\App\Http\Controllers\LicensesController@insert');
				Route::post('/licenses/edit/{id}', '\App\Http\Controllers\LicensesController@edit');
				Route::get('/licenses/delete/{id}', '\App\Http\Controllers\LicensesController@delete');
	
				// Users Licenses
				Route::get('/users', '\App\Http\Controllers\UsersController@all');
				Route::post('/users/create', action: '\App\Http\Controllers\UsersController@create');
				Route::post('/users/edit/{id}', action: '\App\Http\Controllers\UsersController@edit');
				Route::get('/users/delete/{id}', action: '\App\Http\Controllers\UsersController@delete');
				Route::get('/users/me', '\App\Http\Controllers\UsersController@me');
	
				// TABLES
				Route::get('/tables', '\App\Http\Controllers\TablesController@get');
				Route::post('/tables/create', action: '\App\Http\Controllers\TablesController@create');
				Route::post('/tables/edit/{id}', action: '\App\Http\Controllers\TablesController@edit');
				Route::get('/tables/delete/{id}', action: '\App\Http\Controllers\TablesController@delete');
				Route::get('/tables/download_qr/{id}', '\App\Http\Controllers\TablesController@downloadQRCodeImage');

				// ROOMS
				Route::get('/rooms', '\App\Http\Controllers\RoomsController@get');
				Route::post('/rooms/create', action: '\App\Http\Controllers\RoomsController@create');
				Route::post('/rooms/edit/{id}', action: '\App\Http\Controllers\RoomsController@edit');
				Route::get('/rooms/delete/{id}', action: '\App\Http\Controllers\RoomsController@delete');
				Route::get('/rooms/download_qr/{id}', '\App\Http\Controllers\RoomsController@downloadQRCodeImage');
	
				// Countries
				Route::get('/countries', '\App\Http\Controllers\CountriesController@all');
	
				// Languages
				Route::get('/languages', '\App\Http\Controllers\LanguageController@all');
	
				// Allergens
				Route::get('/allergens', '\App\Http\Controllers\AllergensController@all');
				Route::post('/allergens/create', action: '\App\Http\Controllers\AllergensController@create');
				Route::post('/allergens/edit/{id}', action: '\App\Http\Controllers\AllergensController@edit');
				Route::get('/allergens/delete/{id}', action: '\App\Http\Controllers\AllergensController@delete');
	
				// Ingridients
				Route::get('/ingridients', '\App\Http\Controllers\IngridientsController@all');
				Route::post('/ingridients/create', action: '\App\Http\Controllers\IngridientsController@create');
				Route::post('/ingridients/edit/{id}', action: '\App\Http\Controllers\IngridientsController@edit');
				Route::get('/ingridients/delete/{id}', action: '\App\Http\Controllers\IngridientsController@delete');
	
				// Extras
				Route::get('/extras', '\App\Http\Controllers\ExtrasController@all');
				Route::post('/extras/create', action: '\App\Http\Controllers\ExtrasController@create');
				Route::post('/extras/edit/{id}', action: '\App\Http\Controllers\ExtrasController@edit');
				Route::get('/extras/delete/{id}', action: '\App\Http\Controllers\ExtrasController@delete');
	
				// Preferences
				Route::get('/preferences', '\App\Http\Controllers\PreferencesController@all');
				Route::post('/preferences/create', action: '\App\Http\Controllers\PreferencesController@create');
				Route::post('/preferences/edit/{id}', action: '\App\Http\Controllers\PreferencesController@edit');
				Route::get('/preferences/delete/{id}', action: '\App\Http\Controllers\PreferencesController@delete');
	
				Route::get('/orders', 'App\Http\Controllers\OrderController@get');
				Route::get('/orders/delete/{id}', action: '\App\Http\Controllers\OrderController@delete');
				Route::post('/orders/edit/{id}', action: '\App\Http\Controllers\OrderController@edit');
	
				Route::post('/translations/menu/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdateMenuTranslations');
				Route::post('/translations/category/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdateCategoryTranslations');
				Route::post('/translations/allergen/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdateAllergenTranslations');
				Route::post('/translations/ingridient/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdateIngridientTranslations');
				Route::post('/translations/extra/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdateExtraTranslations');			
				Route::post('/translations/preference/{id}', '\App\Http\Controllers\TranslationsController@addOrUpdatePreferenceTranslations');
	
	
				Route::get('/testificate', function() {
					dd('Here in auth');
				});
			});
		});




?>