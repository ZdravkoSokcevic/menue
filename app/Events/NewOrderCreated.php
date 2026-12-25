<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Log;

class NewOrderCreated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Order $order;

    /**
     * Create a new event instance.
     */
    public function __construct(Order $o)
    {
        $this->order = $o;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        $table = $this->order->table;
        $company = $table->company->id;
        if(!$table || !$company) {
            Log::info('Empty Broadcast done!',[
                'table_exists' => $table,
                'company' => $company
            ]);
            return [
            ];
        }

        Log::info('Broadcast done!');
        return [
            new PrivateChannel('new_order.' . $table->company->id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'order.added';
    }
}
