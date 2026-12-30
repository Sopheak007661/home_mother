<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class QrImageService
{
    private const DIRECTORY = 'qr-codes';

    private const ALLOWED_IMAGE_TYPES = [
        IMAGETYPE_JPEG,
        IMAGETYPE_PNG,
        IMAGETYPE_WEBP,
    ];

    /**
     * Validate, re-encode via GD to strip metadata/payloads, and store on the private disk.
     */
    public function store(UploadedFile $file): string
    {
        if (! $file->isValid()) {
            throw ValidationException::withMessages([
                'image' => ['The uploaded image is invalid.'],
            ]);
        }

        $bytes = file_get_contents($file->getRealPath());
        if ($bytes === false || $bytes === '') {
            throw ValidationException::withMessages([
                'image' => ['Could not read the uploaded image.'],
            ]);
        }

        $info = @getimagesizefromstring($bytes);
        if ($info === false || ! in_array($info[2], self::ALLOWED_IMAGE_TYPES, true)) {
            throw ValidationException::withMessages([
                'image' => ['Only valid JPG, PNG, or WEBP images are allowed.'],
            ]);
        }

        if (! function_exists('imagecreatefromstring') || ! function_exists('imagepng')) {
            throw ValidationException::withMessages([
                'image' => ['Server image processing extension (GD) is required for uploads.'],
            ]);
        }

        $sourceImage = @imagecreatefromstring($bytes);
        if ($sourceImage === false) {
            throw ValidationException::withMessages([
                'image' => ['Could not decode the uploaded image.'],
            ]);
        }

        imagealphablending($sourceImage, false);
        imagesavealpha($sourceImage, true);

        ob_start();
        $encoded = imagepng($sourceImage, null, 6);
        $pngBytes = ob_get_clean();
        imagedestroy($sourceImage);

        if (! $encoded || $pngBytes === false || $pngBytes === '') {
            throw ValidationException::withMessages([
                'image' => ['Could not re-encode the uploaded image.'],
            ]);
        }

        $relativePath = self::DIRECTORY.'/'.Str::uuid()->toString().'.png';
        Storage::disk('local')->put($relativePath, $pngBytes);

        return $relativePath;
    }

    /**
     * Resolve an existing QR image path strictly confined inside private storage/app/private/qr-codes.
     */
    public function resolvePrivatePath(string $relativePath): ?string
    {
        $disk = Storage::disk('local');
        if (! str_starts_with($relativePath, self::DIRECTORY.'/')) {
            return null;
        }

        $baseDir = realpath($disk->path(self::DIRECTORY));
        $fullPath = realpath($disk->path($relativePath));

        if ($baseDir === false || $fullPath === false) {
            return null;
        }

        if (! str_starts_with($fullPath, $baseDir.DIRECTORY_SEPARATOR)) {
            return null;
        }

        return is_file($fullPath) ? $fullPath : null;
    }

    /**
     * Delete a QR image from the private disk if it exists within the confined directory.
     */
    public function delete(string $relativePath): void
    {
        if ($this->resolvePrivatePath($relativePath) !== null) {
            Storage::disk('local')->delete($relativePath);
        }
    }
}
