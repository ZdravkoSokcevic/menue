<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Log;

// Usage: OrderStatusUpdated::dispatch($order->slug, (int) $order->status);

class OrderStatusUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public string $slug;
    public int $status;
    /**
     * Create a new event instance.
     */
    public function __construct(string $slug, int $status)
    {
        $this->slug = $slug;
        $this->status = $status;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        Log::info(json_encode([
            'status'=> $this->status,
            'slug' => $this->slug,
            'channel' => 'orders'. $this->slug
        ]));
        return [
            new Channel('orders.'. $this->slug),
        ];
    }

    public function broadcastAs(): string
    {
        return 'status.updated';
    }
}
