<?php

namespace App\Http\Controllers;

use App\Mail\ContactMessageMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    /** Topics a player can choose; the key travels in the email subject. */
    public const TOPICS = [
        'account' => 'Account and login',
        'payments' => 'Payments and refunds',
        'privacy' => 'Privacy and my data (GDPR request)',
        'bug' => 'Bug report',
        'other' => 'Something else',
    ];

    public function show(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Content/Contact', [
            'topics' => collect(self::TOPICS)->map(fn (string $label, string $key) => ['key' => $key, 'label' => $label])->values(),
            'prefill' => [
                'name' => $user ? trim("{$user->name} {$user->surname}") : '',
                'email' => $user?->email ?? '',
                'topic' => array_key_exists((string) $request->query('topic'), self::TOPICS) ? $request->query('topic') : '',
            ],
        ]);
    }

    public function send(Request $request): RedirectResponse
    {
        // Bots fill every field; people never see this one.
        if (filled($request->input('website'))) {
            return back()->with('status', 'Thank you. Your message has been sent.');
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'topic' => ['required', 'in:'.implode(',', array_keys(self::TOPICS))],
            'order' => ['nullable', 'string', 'max:20'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        Mail::to(config('company.email'))->send(new ContactMessageMail($data + [
            'topic_label' => self::TOPICS[$data['topic']],
            'user_id' => $request->user()?->id,
        ]));

        return back()->with('status', 'Thank you. Your message has been sent, and we will reply to '.$data['email'].'.');
    }
}
