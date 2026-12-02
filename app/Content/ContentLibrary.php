<?php

namespace App\Content;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

/**
 * Markdown pages in resources/content/{section}/{slug}.md with a small front matter block.
 * Placeholders like {{ company.name }} or {{ progression.summon.pity }} are read from config,
 * so texts never drift from the game's real numbers or the operator's details.
 */
class ContentLibrary
{
    /**
     * @return Collection<int, array{slug: string, title: string, summary: string, order: int, image: ?string}>
     */
    public function list(string $section): Collection
    {
        return collect(File::glob($this->path($section, '*')))
            ->map(fn (string $file) => $this->parse($section, basename($file, '.md'))['meta'])
            ->sortBy('order')
            ->values();
    }

    /**
     * @return array{meta: array{slug: string, title: string, summary: string, order: int, image: ?string}, html: string}|null
     */
    public function find(string $section, string $slug): ?array
    {
        if (! preg_match('/^[a-z0-9-]+$/', $slug) || ! File::exists($this->path($section, $slug))) {
            return null;
        }

        return $this->parse($section, $slug);
    }

    /**
     * @return array{meta: array{slug: string, title: string, summary: string, order: int, image: ?string}, html: string}
     */
    private function parse(string $section, string $slug): array
    {
        $raw = $this->fill(File::get($this->path($section, $slug)));
        $meta = ['slug' => $slug, 'title' => Str::headline($slug), 'summary' => '', 'order' => 100, 'image' => null];

        if (preg_match('/\A---\R(.*?)\R---\R/s', $raw, $m)) {
            foreach (preg_split('/\R/', $m[1]) as $line) {
                [$key, $value] = array_map('trim', explode(':', $line, 2)) + [1 => ''];
                $meta[$key] = $key === 'order' ? (int) $value : $value;
            }
            $raw = substr($raw, strlen($m[0]));
        }

        return ['meta' => $meta, 'html' => Str::markdown($raw, ['html_input' => 'escape', 'allow_unsafe_links' => false])];
    }

    private function fill(string $text): string
    {
        return preg_replace_callback('/\{\{\s*([a-z_]+(?:\.[a-z0-9_]+)+)\s*\}\}/', function (array $m) {
            $value = config($m[1]);

            return is_scalar($value) ? (string) $value : $m[0];
        }, $text);
    }

    private function path(string $section, string $slug): string
    {
        return resource_path("content/{$section}/{$slug}.md");
    }
}
