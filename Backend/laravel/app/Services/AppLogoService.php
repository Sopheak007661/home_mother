<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AppLogoService
{
    private const DIRECTORY = 'logos';

    private const ALLOWED_IMAGE_TYPES = [
        IMAGETYPE_JPEG,
        IMAGETYPE_PNG,
        IMAGETYPE_WEBP,
    ];

    /**
     * Allowed public icon size keys mapped to their generated filenames.
     *
     * @var array<string, string>
     */
    public const SIZE_FILES = [
        '64' => 'logo-64.png',
        '180' => 'logo-180.png',
        '192' => 'logo-192.png',
        '512' => 'logo-512.png',
        'maskable-512' => 'logo-maskable-512.png',
    ];

    /**
     * Validate, center-crop to square, re-encode via GD (strips metadata/payloads),
     * and store multi-size PNG icons (including maskable safe-zone icon for Android).
     *
     * Returns the relative directory prefix (e.g. "logos/{uuid}").
     */
    public function store(UploadedFile $file): string
    {
        if (! $file->isValid()) {
            throw ValidationException::withMessages([
                'logo' => ['The uploaded logo file is invalid.'],
            ]);
        }

        $bytes = file_get_contents($file->getRealPath());
        if ($bytes === false || $bytes === '') {
            throw ValidationException::withMessages([
                'logo' => ['Could not read the uploaded logo file.'],
            ]);
        }

        $info = @getimagesizefromstring($bytes);
        if ($info === false || ! in_array($info[2], self::ALLOWED_IMAGE_TYPES, true)) {
            throw ValidationException::withMessages([
                'logo' => ['Only valid JPG, PNG, or WEBP images are allowed.'],
            ]);
        }

        if (! function_exists('imagecreatefromstring') || ! function_exists('imagepng')) {
            throw ValidationException::withMessages([
                'logo' => ['Server image processing extension (GD) is required for logo uploads.'],
            ]);
        }

        $source = @imagecreatefromstring($bytes);
        if ($source === false) {
            throw ValidationException::withMessages([
                'logo' => ['Could not decode the uploaded logo image.'],
            ]);
        }

        // Apply EXIF rotation for mobile JPEG photos so vertical shots stay upright.
        if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $exif = @exif_read_data($file->getRealPath());
            $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;
            $rotated = match ($orientation) {
                3 => @imagerotate($source, 180, 0),
                6 => @imagerotate($source, -90, 0),
                8 => @imagerotate($source, 90, 0),
                default => false,
            };
            if ($rotated !== false) {
                imagedestroy($source);
                $source = $rotated;
            }
        }

        $srcW = max(1, imagesx($source));
        $srcH = max(1, imagesy($source));
        $cropSize = min($srcW, $srcH);
        $cropX = (int) floor(($srcW - $cropSize) / 2);
        $cropY = (int) floor(($srcH - $cropSize) / 2);

        $dir = self::DIRECTORY.'/'.Str::uuid()->toString();
        $disk = Storage::disk('local');

        try {
            $files = [
                self::SIZE_FILES['512'] => $this->renderSquarePng($source, $cropX, $cropY, $cropSize, 512, 0.0),
                self::SIZE_FILES['192'] => $this->renderSquarePng($source, $cropX, $cropY, $cropSize, 192, 0.0),
                self::SIZE_FILES['180'] => $this->renderSquarePng($source, $cropX, $cropY, $cropSize, 180, 0.0),
                self::SIZE_FILES['64'] => $this->renderSquarePng($source, $cropX, $cropY, $cropSize, 64, 0.0),
                // Android maskable icons benefit from safe-zone padding so circles/squircles do not clip edges.
                self::SIZE_FILES['maskable-512'] => $this->renderSquarePng($source, $cropX, $cropY, $cropSize, 512, 0.08),
            ];
            foreach ($files as $filename => $pngBytes) {
                if (! $disk->put($dir.'/'.$filename, $pngBytes)) {
                    throw new \RuntimeException('Failed to write icon file: '.$filename);
                }
            }
        } catch (\Throwable) {
            $this->delete($dir);
            imagedestroy($source);
            throw ValidationException::withMessages([
                'logo' => ['Could not save the uploaded logo image on the server. Please check storage permissions and try again.'],
            ]);
        }

        imagedestroy($source);

        return $dir;
    }

    /**
     * Resolve a generated icon PNG strictly confined inside storage/app/private/logos/{uuid}.
     */
    public function resolveIconPath(string $logoDir, string $sizeKey): ?string
    {
        if (! isset(self::SIZE_FILES[$sizeKey])) {
            return null;
        }
        if (! str_starts_with($logoDir, self::DIRECTORY.'/')) {
            return null;
        }

        $relativePath = rtrim($logoDir, '/').'/'.self::SIZE_FILES[$sizeKey];
        $disk = Storage::disk('local');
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
     * Delete a logo directory strictly confined inside storage/app/private/logos.
     */
    public function delete(?string $logoDir): void
    {
        if ($logoDir === null || $logoDir === '') {
            return;
        }
        if (! str_starts_with($logoDir, self::DIRECTORY.'/')) {
            return;
        }

        $disk = Storage::disk('local');
        $baseDir = realpath($disk->path(self::DIRECTORY));
        $targetDir = realpath($disk->path($logoDir));

        if ($baseDir === false || $targetDir === false) {
            return;
        }

        if (! str_starts_with($targetDir, $baseDir.DIRECTORY_SEPARATOR)) {
            return;
        }

        $disk->deleteDirectory($logoDir);
    }

    /**
     * @param  \GdImage  $source
     */
    private function renderSquarePng($source, int $srcX, int $srcY, int $cropSize, int $targetSize, float $paddingRatio): string
    {
        $canvas = imagecreatetruecolor($targetSize, $targetSize);
        if ($canvas === false) {
            throw new \RuntimeException('Failed to create GD canvas.');
        }

        if ($paddingRatio > 0.0) {
            // Solid brand-friendly background for maskable icons so OS masks look clean.
            $bg = imagecolorallocate($canvas, 15, 118, 110);
            imagefilledrectangle($canvas, 0, 0, $targetSize, $targetSize, $bg);
            imagealphablending($canvas, true);
        } else {
            imagealphablending($canvas, false);
            $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
            imagefilledrectangle($canvas, 0, 0, $targetSize, $targetSize, $transparent);
            imagesavealpha($canvas, true);
        }

        $pad = (int) round($targetSize * $paddingRatio);
        $inner = max(1, $targetSize - ($pad * 2));

        imagecopyresampled(
            $canvas,
            $source,
            $pad,
            $pad,
            $srcX,
            $srcY,
            $inner,
            $inner,
            $cropSize,
            $cropSize
        );

        if ($paddingRatio <= 0.0) {
            imagesavealpha($canvas, true);
        }

        ob_start();
        $ok = imagepng($canvas, null, 6);
        $pngBytes = ob_get_clean();
        imagedestroy($canvas);

        if (! $ok || $pngBytes === false || $pngBytes === '') {
            throw new \RuntimeException('Failed to encode PNG icon.');
        }

        return $pngBytes;
    }
}
