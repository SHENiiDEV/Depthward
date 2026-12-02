<?php

namespace Tests\Feature;

use Tests\TestCase;

class ContentPagesTest extends TestCase
{
    public function test_legal_documents_render_with_the_operators_details(): void
    {
        config(['company.name' => 'Rift Games Ltd']);

        foreach (['terms', 'privacy', 'refund', 'cookies'] as $page) {
            $this->get("/{$page}")->assertOk()->assertInertia(fn ($p) => $p->component('Content/Article')
                ->where('article.kind', 'legal')
                ->where('article.meta.slug', $page)
                ->where('article.html', fn (string $html) => ! str_contains($html, '{{') && ($page === 'cookies' || str_contains($html, 'Rift Games Ltd')))
                ->has('related', 3));
        }
    }

    public function test_guides_quote_the_games_real_numbers(): void
    {
        config(['progression.summon.pity' => 77]);

        $this->get('/guides')->assertOk()->assertInertia(fn ($p) => $p->component('Content/Guides')
            ->has('guides', 6)
            ->where('guides.0.slug', 'beginners-guide'));

        $this->get('/guides/summoning-rates-and-pity')->assertOk()->assertInertia(fn ($p) => $p
            ->where('article.html', fn (string $html) => str_contains($html, 'by the 77th summon')));
    }

    public function test_unknown_or_malformed_guides_are_not_found(): void
    {
        $this->get('/guides/no-such-guide')->assertNotFound();
        $this->get('/guides/..%2F..%2F.env')->assertNotFound();
    }

    public function test_about_and_faq_pages_render(): void
    {
        $this->get('/about')->assertOk()->assertInertia(fn ($p) => $p->component('Content/Article')->where('article.meta.slug', 'about'));
        $this->get('/faq')->assertOk()->assertInertia(fn ($p) => $p->component('Content/Faq')
            ->where('groups.2.items.1.a', fn ($a) => str_contains(collect($a)->implode(' '), 'by the '.config('progression.summon.pity').'th summon')));
    }
}
