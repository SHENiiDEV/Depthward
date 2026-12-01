<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class ImportArtTest extends TestCase
{
    private string $source;

    private string $public;

    private string $index;

    private ?string $savedIndex = null;

    protected function setUp(): void
    {
        parent::setUp();
        $this->source = sys_get_temp_dir().'/art-src-'.uniqid();
        $this->public = sys_get_temp_dir().'/art-pub-'.uniqid();
        $this->index = resource_path('js/art/raster.json');
        $this->savedIndex = is_file($this->index) ? File::get($this->index) : null;
        File::ensureDirectoryExists($this->source);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->source);
        File::deleteDirectory($this->public);
        $this->savedIndex === null ? File::delete($this->index) : File::put($this->index, $this->savedIndex);
        parent::tearDown();
    }

    /** A transparent canvas with an opaque "character" in the middle, like a generated cutout. */
    private function cutout(string $name, int $w = 600, int $h = 900): void
    {
        $img = imagecreatetruecolor($w, $h);
        imagealphablending($img, false);
        imagesavealpha($img, true);
        imagefill($img, 0, 0, imagecolorallocatealpha($img, 0, 0, 0, 127));
        imagefilledrectangle($img, 250, 200, 350, 800, imagecolorallocatealpha($img, 200, 60, 60, 0));
        imagepng($img, "{$this->source}/$name.png");
    }

    public function test_it_builds_portrait_figure_and_full_art_and_lists_the_character(): void
    {
        $this->cutout('varyn');
        $this->cutout('b3-boss');
        $this->cutout('not-a-character');

        $this->artisan('art:import', ['source' => $this->source, '--public' => $this->public])
            ->expectsOutputToContain('Skipped not-a-character.png')
            ->assertSuccessful();

        foreach (['heroes/varyn', 'enemies/b3-boss'] as $dir) {
            foreach (['portrait' => [256, 256], 'figure' => [400, 520], 'full' => [400, 520]] as $variant => $size) {
                $path = "{$this->public}/art/$dir/$variant.webp";
                $this->assertFileExists($path);
                $this->assertSame($size, array_slice(getimagesize($path), 0, 2), $path);
            }
        }
        $this->assertSame(['heroes' => ['varyn'], 'enemies' => ['b3-boss']], json_decode(File::get($this->index), true));
    }

    public function test_the_figure_is_trimmed_and_stands_on_the_ground_line(): void
    {
        $this->cutout('seren');
        $this->artisan('art:import', ['source' => $this->source, '--public' => $this->public])->assertSuccessful();

        $figure = imagecreatefromwebp("{$this->public}/art/heroes/seren/figure.webp");
        $alpha = fn (int $x, int $y) => (imagecolorat($figure, $x, $y) >> 24) & 0x7F;
        $this->assertLessThan(60, $alpha(200, 505), 'feet should sit just above the bottom edge');
        $this->assertGreaterThan(100, $alpha(200, 2), 'nothing above the head');
        $this->assertGreaterThan(100, $alpha(5, 300), 'transparent at the sides');
    }

    public function test_it_fails_cleanly_for_a_missing_folder(): void
    {
        $this->artisan('art:import', ['source' => '/no/such/folder'])->assertFailed();
    }
}
