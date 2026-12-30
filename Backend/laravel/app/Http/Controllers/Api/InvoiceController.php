<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Invoice\IndexInvoiceRequest;
use App\Http\Requests\Invoice\StoreInvoiceRequest;
use App\Http\Requests\Invoice\UpdateInvoiceRequest;
use App\Http\Requests\Invoice\UpdateItemPaymentRequest;
use App\Http\Resources\InvoiceItemResource;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Setting;
use App\Services\AuditLogger;
use App\Services\InvoiceNumberGenerator;
use App\Services\MoneyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class InvoiceController extends Controller
{
    public function index(IndexInvoiceRequest $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Invoice::class);

        $validated = $request->validated();
        $query = Invoice::query()
            ->with([
                'creator:id,name,email,role,is_active,created_at',
                'items.originProvince',
                'items.destinationProvince',
            ])
            ->orderByDesc('invoice_date')
            ->orderByDesc('id');

        if (! empty($validated['search'])) {
            $escaped = addcslashes(trim($validated['search']), '\\%_');
            $pattern = '%'.$escaped.'%';

            $query->where(function ($subQuery) use ($pattern): void {
                $subQuery->where('customer_name', 'like', $pattern)
                    ->orWhereHas('items', function ($itemQuery) use ($pattern): void {
                        $itemQuery->where('truck_plate', 'like', $pattern);
                    });
            });
        }

        if (! empty($validated['from_date'])) {
            $query->whereDate('invoice_date', '>=', $validated['from_date']);
        }

        if (! empty($validated['to_date'])) {
            $query->whereDate('invoice_date', '<=', $validated['to_date']);
        }

        if (! empty($validated['currency'])) {
            $query->where('currency', $validated['currency']);
        }

        $perPage = (int) ($validated['per_page'] ?? 15);

        return InvoiceResource::collection($query->paginate($perPage));
    }

    public function store(StoreInvoiceRequest $request, InvoiceNumberGenerator $generator): JsonResponse
    {
        $validated = $request->validated();
        $year = Carbon::createFromFormat('Y-m-d', $validated['invoice_date'])->year;

        $invoice = DB::transaction(function () use ($request, $validated, $year, $generator): Invoice {
            $rateSetting = (string) (Setting::query()->where('key', 'exchange_rate')->value('value') ?? '4000.00');
            $exchangeRate = MoneyCalculator::format($rateSetting, 2);
            $invoiceNo = $generator->nextForYear($year);

            $invoice = Invoice::query()->create([
                'invoice_no' => $invoiceNo,
                'invoice_date' => $validated['invoice_date'],
                'customer_name' => $validated['customer_name'],
                'currency' => $validated['currency'],
                'exchange_rate' => $exchangeRate,
                'created_by' => $request->user()->id,
            ]);

            foreach ($validated['items'] as $itemData) {
                $fee = MoneyCalculator::format((string) $itemData['fee'], 2);
                $invoice->items()->create([
                    'truck_plate' => $itemData['truck_plate'],
                    'origin_province_id' => $itemData['origin_province_id'],
                    'destination_province_id' => $itemData['destination_province_id'],
                    'goods_type' => $itemData['goods_type'],
                    'fee' => $fee,
                    'fee_usd' => MoneyCalculator::toUsd($fee, $validated['currency'], $exchangeRate),
                    'is_paid' => (bool) ($itemData['is_paid'] ?? false),
                ]);
            }

            return $invoice;
        });

        $invoice->load([
            'creator:id,name,email,role,is_active,created_at',
            'items.originProvince',
            'items.destinationProvince',
        ]);

        AuditLogger::log('invoice.created', $request, [
            'invoice_id' => $invoice->id,
            'invoice_no' => $invoice->invoice_no,
            'item_count' => $invoice->items->count(),
        ]);

        return InvoiceResource::make($invoice)
            ->response()
            ->setStatusCode(201);
    }

    public function show(Invoice $invoice): InvoiceResource
    {
        $this->authorize('view', $invoice);

        $invoice->load([
            'creator:id,name,email,role,is_active,created_at',
            'items.originProvince',
            'items.destinationProvince',
        ]);

        return InvoiceResource::make($invoice);
    }

    public function update(UpdateInvoiceRequest $request, Invoice $invoice): InvoiceResource
    {
        $validated = $request->validated();

        DB::transaction(function () use ($invoice, $validated): void {
            $exchangeRate = (string) $invoice->exchange_rate;

            $invoice->update([
                'invoice_date' => $validated['invoice_date'],
                'customer_name' => $validated['customer_name'],
                'currency' => $validated['currency'],
            ]);

            $invoice->items()->delete();

            foreach ($validated['items'] as $itemData) {
                $fee = MoneyCalculator::format((string) $itemData['fee'], 2);
                $invoice->items()->create([
                    'truck_plate' => $itemData['truck_plate'],
                    'origin_province_id' => $itemData['origin_province_id'],
                    'destination_province_id' => $itemData['destination_province_id'],
                    'goods_type' => $itemData['goods_type'],
                    'fee' => $fee,
                    'fee_usd' => MoneyCalculator::toUsd($fee, $validated['currency'], $exchangeRate),
                    'is_paid' => (bool) ($itemData['is_paid'] ?? false),
                ]);
            }
        });

        $invoice->refresh()->load([
            'creator:id,name,email,role,is_active,created_at',
            'items.originProvince',
            'items.destinationProvince',
        ]);

        AuditLogger::log('invoice.updated', $request, [
            'invoice_id' => $invoice->id,
            'invoice_no' => $invoice->invoice_no,
            'item_count' => $invoice->items->count(),
        ]);

        return InvoiceResource::make($invoice);
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $this->authorize('delete', $invoice);

        $invoiceId = $invoice->id;
        $invoiceNo = $invoice->invoice_no;
        $invoice->delete();

        AuditLogger::log('invoice.deleted', request(), [
            'invoice_id' => $invoiceId,
            'invoice_no' => $invoiceNo,
        ]);

        return response()->json([
            'message' => 'Invoice deleted successfully.',
        ]);
    }

    public function updateItemPayment(
        UpdateItemPaymentRequest $request,
        Invoice $invoice,
        InvoiceItem $item
    ): InvoiceItemResource {
        abort_if((int) $item->invoice_id !== (int) $invoice->id, 404);

        $item->update([
            'is_paid' => (bool) $request->validated('is_paid'),
        ]);

        $item->load(['originProvince', 'destinationProvince']);

        AuditLogger::log('invoice_item.payment_updated', $request, [
            'invoice_id' => $invoice->id,
            'invoice_no' => $invoice->invoice_no,
            'item_id' => $item->id,
            'is_paid' => $item->is_paid,
        ]);

        return InvoiceItemResource::make($item);
    }
}
