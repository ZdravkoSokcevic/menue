<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('app_translations', function (Blueprint $table) {
            $table->bigInteger('company_id')
                ->unsigned()
                ->nullable();
            $table->string('key')
                ->unique();
            $table->text('fallback');
            $table->text('translation');
            $table->bigInteger('language_id')
                ->unsigned();
            // 0 for admin panel, 1 for website
            $table->tinyInteger('type')->default(0);

            $table->primary([ 'key', 'company_id', 'language_id', 'type' ], 'app_translations_identity_unique');
            
            $table->index(['company_id', 'type']);
            $table->index('language_id');

            $table->timestamps();
            $table->collation('utf8mb4_0900_ai_ci');
        });

        Schema::table('app_translations', function (Blueprint $table) {
            $table->foreign('company_id')
                ->references('id')
                ->on('companies')
                ->onUpdate('cascade')
                ->onDelete('set null');

            $table->foreign('language_id')
                ->references('id')
                ->on('languages')
                ->onUpdate('cascade')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('app_translations', function (Blueprint $table) {
            $table->dropForeign('company_id');
        });
        Schema::dropIfExists('app_translations');
    }
};
