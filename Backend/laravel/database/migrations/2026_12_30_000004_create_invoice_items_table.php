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
        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->string('truck_plate', 50)->index();
            $table->foreignId('origin_province_id')->constrained('provinces');
            $table->foreignId('destination_province_id')->constrained('provinces');
            $table->string('goods_type');
            $table->decimal('fee', 15, 2);
            $table->decimal('fee_usd', 15, 4);
            $table->boolean('is_paid')->default(false)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
    }
};
