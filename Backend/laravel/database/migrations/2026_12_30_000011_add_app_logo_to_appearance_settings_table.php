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
        Schema::table('appearance_settings', function (Blueprint $table): void {
            $table->string('app_logo_path', 255)->nullable()->after('background_image_path');
            $table->unsignedInteger('app_logo_version')->default(0)->after('app_logo_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('appearance_settings', function (Blueprint $table): void {
            $table->dropColumn(['app_logo_path', 'app_logo_version']);
        });
    }
};
