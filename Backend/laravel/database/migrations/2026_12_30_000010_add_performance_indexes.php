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
        Schema::table('invoices', function (Blueprint $table): void {
            $table->index(['deleted_at', 'invoice_date', 'id'], 'invoices_active_date_id_idx');
            $table->index(['deleted_at', 'currency', 'invoice_date'], 'invoices_active_currency_date_idx');
        });

        Schema::table('invoice_items', function (Blueprint $table): void {
            $table->index(['invoice_id', 'is_paid'], 'invoice_items_invoice_paid_idx');
            $table->index(['destination_province_id', 'is_paid'], 'invoice_items_dest_paid_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table): void {
            $table->dropIndex('invoices_active_date_id_idx');
            $table->dropIndex('invoices_active_currency_date_idx');
        });

        Schema::table('invoice_items', function (Blueprint $table): void {
            $table->dropIndex('invoice_items_invoice_paid_idx');
            $table->dropIndex('invoice_items_dest_paid_idx');
        });
    }
};
