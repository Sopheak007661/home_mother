<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AppearanceImageService
{
    private const DIRECTORY = 'backgrounds';

    private const MAX_WIDTH = 1920;

    private const MAX_HEIGHT = 1920;

    private const ALLOWED_IMAGE_TYPES = [
        IMAGETYPE_JPEG,
        IMAGETYPE_PNG,
        IMAGETYPE_WEBP,
    ];

    /**
     * Validate, optionally resize, re-encode via GD to strip metadata/payloads,
     * and store on the private local disk under a random UUID filename.
     */
    public function store(UploadedFile $file): string
    {
        if (! $file->isValid()) {
            throw ValidationException::withMessages([
                'image' => ['The uploaded background image is invalid.'],
            ]);
        }

        $bytes = file_get_contents($file->getRealPath());
        if ($bytes === false || $bytes === '') {
            throw ValidationException::withMessages([
                'image' => ['Could not read the uploaded background image.'],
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
                'image' => ['Could not decode the uploaded background image.'],
            ]);
        }

        $width = imagesx($sourceImage);
        $height = imagesy($sourceImage);
        $outputImage = $sourceImage;

        if ($width > self::MAX_WIDTH || $height > self::MAX_HEIGHT) {
            $scale = min(self::MAX_WIDTH / max(1, $width), self::MAX_HEIGHT / max(1, $height));
            $targetWidth = max(1, (int) round($width * $scale));
            $targetHeight = max(1, (int) round($height * $scale));

            $resized = imagecreatetruecolor($targetWidth, $targetHeight);
            if ($resized !== false) {
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                imagecopyresampled($resized, $sourceImage, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);
                imagedestroy($sourceImage);
                $outputImage = $resized;
            }
        }

        imagealphablending($outputImage, false);
        imagesavealpha($outputImage, true);

        ob_start();
        $encoded = imagepng($outputImage, null, 6);
        $pngBytes = ob_get_clean();
        imagedestroy($outputImage);

        if (! $encoded || $pngBytes === false || $pngBytes === '') {
            throw ValidationException::withMessages([
                'image' => ['Could not re-encode the uploaded background image.'],
            ]);
        }

        $relativePath = self::DIRECTORY.'/'.Str::uuid()->toString().'.png';
        Storage::disk('local')->put($relativePath, $pngBytes);

        return $relativePath;
    }

    /**
     * Resolve an existing background image strictly confined inside private storage/app/private/backgrounds.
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
     * Delete a background image from the private disk if it exists within the confined directory.
     */
    public function delete(?string $relativePath): void
    {
        if ($relativePath === null || $relativePath === '') {
            return;
        }

        if ($this->resolvePrivatePath($relativePath) !== null) {
            Storage::disk('local')->delete($relativePath);
        }
    }
}
