<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\QrCode\StoreQrCodeRequest;
use App\Http\Resources\QrCodeResource;
use App\Models\QrCode;
use App\Services\AuditLogger;
use App\Services\QrImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class QrCodeController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', QrCode::class);

        $qrCodes = QrCode::query()
            ->with('creator:id,name,email,role,is_active,created_at')
            ->orderByDesc('id')
            ->get();

        return QrCodeResource::collection($qrCodes);
    }

    public function store(StoreQrCodeRequest $request, QrImageService $imageService): JsonResponse
    {
        $validated = $request->validated();
        $path = $imageService->store($request->file('image'));

        $qrCode = QrCode::query()->create([
            'name' => $validated['name'],
            'truck_plate' => $validated['truck_plate'],
            'image_path' => $path,
            'created_by' => $request->user()->id,
        ]);

        $qrCode->load('creator:id,name,email,role,is_active,created_at');

        AuditLogger::log('qr_code.created', $request, [
            'qr_code_id' => $qrCode->id,
            'truck_plate' => $qrCode->truck_plate,
        ]);

        return QrCodeResource::make($qrCode)
            ->response()
            ->setStatusCode(201);
    }

    public function image(QrCode $qrCode, QrImageService $imageService): BinaryFileResponse
    {
        $this->authorize('view', $qrCode);

        $fullPath = $imageService->resolvePrivatePath($qrCode->image_path);
        abort_if($fullPath === null, 404);

        return response()->file($fullPath, [
            'Content-Type' => 'image/png',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function destroy(QrCode $qrCode, QrImageService $imageService): JsonResponse
    {
        $this->authorize('delete', $qrCode);

        $id = $qrCode->id;
        $plate = $qrCode->truck_plate;
        $path = $qrCode->image_path;

        $qrCode->delete();
        $imageService->delete($path);

        AuditLogger::log('qr_code.deleted', request(), [
            'qr_code_id' => $id,
            'truck_plate' => $plate,
        ]);

        return response()->json([
            'message' => 'QR code deleted successfully.',
        ]);
    }
}
