<?php
namespace App\Http\Repositories;

use App\Events\OrderStatusUpdated;
use App\Models\Order;
use Illuminate\Database\Eloquent\Collection;
use App\Interfaces\OrderRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Log;
class OrderRepository implements OrderRepositoryInterface
{
    private Order $order;
    public function __construct()
    {
        $this->order = new Order();
    }
    public function store(Array $data)
    {
        // dd($data);
        $this->order->fill($data);
        // Should include potential try/catch block
        $this->order->save();
        return $this->order;
    }

    public function all(): Collection | LengthAwarePaginator
    {
        $user = request()->user();
        $companyId = $user->getActiveCompanyId();
        // TODO: return just orders that are 
        // from the menu from that restaurant/hotel
        $q =  Order::with([
                'table',
                'items', 
                'items.menu',
                'items.menu.company', 
                'items.modifications', 
                'items.modifications.extra', 
                'items.modifications.preference' => function($q)use($companyId) {
            // $q->select('items.menu.id');
            // $q->where('items.menu.company_id', $companyId);
            
        }])
        ->whereHas('items')
            // 0 - ordered / unprocessed
            // 1 - ordered / processed
            // 2 - processed / finished
            // 3 - paid
            ->orderBy('status', 'asc')
            ->orderBy('created_at', 'asc')
        ->whereHas('items.menu', function ($query) use ($companyId) {
            $query->where('company_id', $companyId);
        });

        if(request()->has('status'))
            $q->where('status', request()->input('status'));

        // $q->where('items.menu.company.id', $companyId);
        

        return $q->get();
    }

    public function edit($id, $data): Order|bool
    {
        $row = $this->order->find($id);
        $old_row_status = $row->status;
        $settings = config('settings');
        Log::info(json_encode([
            'status_old' => $row->status,
            'status_new' => $data['status'],
            'diff' => $row->status != $data['status'] 
        ]));
        if($row && $row->update($data)) {
            if($old_row_status != $data['status'] && $settings['isWebSocketEnabled'] == true) {
                Log::info('Sending new order updated event: ');
                // OrderStatusUpdated::dispatch($row->slug, (int) $row['status']);
                event(new OrderStatusUpdated($row->slug, (int) $row->status));
            }
            return $row;
        }
        return false;
    }

    public function delete($id): bool | null
    {
        return $this->order->find($id)->delete();
    }
}

?>