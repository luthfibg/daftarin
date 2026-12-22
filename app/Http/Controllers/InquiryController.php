<?php

namespace App\Http\Controllers;

use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inquiries/index', [
            'inquiries' => Inquiry::query()
                ->orderByRaw('handled_at is not null')
                ->latest('id')
                ->limit(100)
                ->get()
                ->map(fn (Inquiry $inquiry) => [
                    ...$inquiry->only(['id', 'type', 'name', 'email', 'phone', 'company', 'message']),
                    'date' => $inquiry->created_at?->format('d/m/Y'),
                    'handled' => $inquiry->handled_at !== null,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:registration,question'],
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'company' => ['nullable', 'required_if:type,registration', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
            // Kolom jebakan untuk bot: harus tetap kosong.
            'website' => ['prohibited'],
        ]);

        Inquiry::create($data);

        return back();
    }

    public function update(Inquiry $inquiry): RedirectResponse
    {
        $inquiry->forceFill(['handled_at' => now()])->save();

        return back();
    }
}
