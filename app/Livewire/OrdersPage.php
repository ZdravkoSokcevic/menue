<?php
namespace App\Livewire;

use App\Models\Code;
use App\Models\Menu;
use Illuminate\Http\Request;
use Livewire\Attributes\Layout;
use Livewire\Component;
#[Layout('layouts.frontapp')]
class OrdersPage extends Component
{
    public $appSettings;
    public function render(Request $r)
    {
        $data = [
            'appSettings'   => config('settings'),
            'page'          => 'orders'
        ];
        // dd('here');
        return view('livewire.orders-page')
            ->layout('layouts.frontapp', $data)
            ->with($data);
    }
}
?>