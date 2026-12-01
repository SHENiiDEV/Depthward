<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class PageController extends Controller
{
    public function home()
    {
        return Inertia::render('Landing');
    }

    public function camp()
    {
        return Inertia::render('Camp');
    }

    public function legal(string $page)
    {
        abort_unless(in_array($page, ['terms', 'privacy', 'refund'], true), 404);

        return Inertia::render('Legal', ['page' => $page]);
    }
}
