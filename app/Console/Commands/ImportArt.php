<?php

namespace App\Console\Commands;

use GdImage;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

#[Signature('art:import {source : Folder with transparent PNG/WebP files named by key (varyn.png, season_1.png, b3-guardian.png, b5-boss.png)} {--public= : Public folder to write into (defaults to public/)}')]
#[Description('Turn generated character art into the portrait, figure and full images the game and landing use')]
class ImportArt extends Command
{
    private const W = 400;

    private const H = 520;

    /** Faction light (heroes) and biome light (enemies), matching resources/js/art/palette.js. */
    private const FACTION = ['order' => [232, 180, 90], 'exiles' => [76, 141, 255], 'deepborn' => [34, 211, 238], 'ashen' => [229, 72, 77]];

    private const BIOME = [[154, 90, 42], [63, 143, 58], [31, 127, 120], [194, 65, 12], [138, 130, 112], [108, 75, 255]];

    public function handle(): int
    {
        $source = rtrim((string) $this->argument('source'), '/');
        $public = rtrim((string) ($this->option('public') ?: public_path()), '/');
        if (! is_dir($source)) {
            $this->error("No such folder: $source");

            return self::FAILURE;
        }

        $done = 0;
        foreach (File::files($source) as $file) {
            $key = strtolower($file->getFilenameWithoutExtension());
            $kind = $this->kindOf($key);
            if ($kind === null) {
                $this->warn("Skipped {$file->getFilename()}: unknown key (use a hero key, season_N, or b<0-5>-<class|boss>)");

                continue;
            }
            $image = $this->load($file->getPathname());
            if (! $image) {
                $this->warn("Skipped {$file->getFilename()}: unreadable image");

                continue;
            }

            $dir = "$public/art/".($kind === 'hero' ? 'heroes' : 'enemies')."/$key";
            File::ensureDirectoryExists($dir);
            [$figure, $top] = $this->figure($image);
            $full = $this->full($figure, $this->light($kind, $key));
            imagewebp($figure, "$dir/figure.webp", 85);
            imagewebp($full, "$dir/full.webp", 82);
            imagewebp($this->portrait($full, $top), "$dir/portrait.webp", 82);
            $this->line("  $kind $key");
            $done++;
        }

        $this->writeIndex($public);
        $this->info("Imported $done image(s). Rebuild the frontend (npm run build) to use them.");

        return self::SUCCESS;
    }

    private function kindOf(string $key): ?string
    {
        if (config("heroes.heroes.$key") || preg_match('/^season_\d+$/', $key)) {
            return 'hero';
        }

        return preg_match('/^b[0-5]-(guardian|blade|marksman|mage|warden|boss)$/', $key) ? 'enemy' : null;
    }

    /** @return array{0: int, 1: int, 2: int} */
    private function light(string $kind, string $key): array
    {
        if ($kind === 'enemy') {
            return self::BIOME[(int) substr($key, 1, 1)];
        }
        $faction = str_starts_with($key, 'season_')
            ? config('seasons.heroes')[((int) substr($key, 7) - 1) % count(config('seasons.heroes'))][2]
            : config("heroes.heroes.$key")[2];

        return self::FACTION[$faction];
    }

    private function load(string $path): ?GdImage
    {
        $img = @imagecreatefromstring((string) file_get_contents($path));
        if (! $img) {
            return null;
        }
        imagepalettetotruecolor($img);
        imagealphablending($img, false);
        imagesavealpha($img, true);

        return $img;
    }

    private function canvas(): GdImage
    {
        $c = imagecreatetruecolor(self::W, self::H);
        imagealphablending($c, false);
        imagesavealpha($c, true);
        imagefill($c, 0, 0, imagecolorallocatealpha($c, 0, 0, 0, 127));

        return $c;
    }

    /**
     * Trims the empty border and fits the character, feet on the ground line, in a 400x520 transparent frame.
     *
     * @return array{0: GdImage, 1: int} the figure and the y of its top edge
     */
    private function figure(GdImage $img): array
    {
        [$x0, $y0, $x1, $y1] = $this->bbox($img);
        $w = $x1 - $x0 + 1;
        $h = $y1 - $y0 + 1;
        $scale = min(380 / $w, 500 / $h);
        $tw = (int) round($w * $scale);
        $th = (int) round($h * $scale);
        $c = $this->canvas();
        $top = self::H - 10 - $th;
        imagecopyresampled($c, $img, (int) ((self::W - $tw) / 2), $top, $x0, $y0, $tw, $th, $w, $h);

        return [$c, $top];
    }

    /** @return array{0: int, 1: int, 2: int, 3: int} bounding box of visible pixels */
    private function bbox(GdImage $img): array
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $minX = $w;
        $minY = $h;
        $maxX = 0;
        $maxY = 0;
        $step = max(1, intdiv(max($w, $h), 600));
        for ($y = 0; $y < $h; $y += $step) {
            for ($x = 0; $x < $w; $x += $step) {
                if (((imagecolorat($img, $x, $y) >> 24) & 0x7F) < 100) {
                    $minX = min($minX, $x);
                    $maxX = max($maxX, $x);
                    $minY = min($minY, $y);
                    $maxY = max($maxY, $y);
                }
            }
        }

        return $maxX < $minX ? [0, 0, $w - 1, $h - 1] : [$minX, $minY, min($w - 1, $maxX + $step), min($h - 1, $maxY + $step)];
    }

    /**
     * The figure on a dark backdrop with its faction or biome light behind it.
     *
     * @param  array{0: int, 1: int, 2: int}  $light
     */
    private function full(GdImage $figure, array $light): GdImage
    {
        $c = imagecreatetruecolor(self::W, self::H);
        for ($y = 0; $y < self::H; $y++) {
            for ($x = 0; $x < self::W; $x++) {
                $d = sqrt((($x - 200) / 230) ** 2 + (($y - 230) / 300) ** 2);
                $glow = max(0.0, 1 - $d) ** 1.6 * 0.7;
                $base = 7 + (1 - $y / self::H) * 8;
                imagesetpixel($c, $x, $y, imagecolorallocate($c,
                    (int) min(255, $base + $light[0] * $glow), (int) min(255, $base + $light[1] * $glow), (int) min(255, $base * 1.4 + $light[2] * $glow)));
            }
        }
        imagealphablending($c, true);
        imagecopy($c, $figure, 0, 0, 0, 0, self::W, self::H);

        return $c;
    }

    /** Head-and-shoulders square taken from the top of the figure. */
    private function portrait(GdImage $full, int $top): GdImage
    {
        $size = 230;
        $y = max(0, min(self::H - $size, $top - 12));
        $p = imagecreatetruecolor(256, 256);
        imagecopyresampled($p, $full, 0, 0, (int) ((self::W - $size) / 2), $y, 256, 256, $size, $size);

        return $p;
    }

    /** Lists every character with imported art, for the frontend (resources/js/art/raster.json). */
    private function writeIndex(string $public): void
    {
        $keys = fn (string $kind) => collect(File::directories("$public/art/$kind"))
            ->filter(fn (string $d) => is_file("$d/figure.webp"))->map(fn (string $d) => basename($d))->sort()->values()->all();
        File::ensureDirectoryExists("$public/art/heroes");
        File::ensureDirectoryExists("$public/art/enemies");
        File::put(resource_path('js/art/raster.json'), json_encode(['heroes' => $keys('heroes'), 'enemies' => $keys('enemies')], JSON_PRETTY_PRINT)."\n");
    }
}
