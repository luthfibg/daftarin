<?php

namespace Tests\Feature;

use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InquiryTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<string, string> */
    private array $payload = [
        'type' => 'question',
        'name' => 'Rina',
        'email' => 'rina@example.com',
        'message' => 'Berapa biayanya?',
    ];

    public function test_visitors_can_send_a_message_but_not_read_messages(): void
    {
        $this->post(route('inquiries.store'), $this->payload)->assertSessionHasNoErrors();

        $this->assertSame(1, Inquiry::count());
        $this->get(route('inquiries.index'))->assertRedirect(route('login'));
    }

    public function test_bots_filling_the_hidden_field_are_rejected(): void
    {
        $this->post(route('inquiries.store'), [...$this->payload, 'website' => 'spam'])
            ->assertSessionHasErrors('website');

        $this->assertSame(0, Inquiry::count());
    }

    public function test_owner_can_read_and_close_messages(): void
    {
        $inquiry = Inquiry::create($this->payload);
        $this->actingAs(User::factory()->create());

        $this->get(route('inquiries.index'))->assertOk();
        $this->patch(route('inquiries.update', $inquiry));

        $this->assertNotNull($inquiry->refresh()->handled_at);
    }
}
