<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with('user', 'items');
        if ($request->status) $query->where('status', $request->status);
        if ($request->search) {
            $query->where('order_number', 'like', "%{$request->search}%")
                  ->orWhereHas('user', fn($q) => $q->where('name', 'like', "%{$request->search}%"));
        }
        return response()->json($query->latest()->paginate(15));
    }

    public function show(Order $order)
    {
        return response()->json($order->load('user', 'items.product'));
    }

    public function update(Request $request, Order $order)
    {
        $request->validate([
            'status'         => 'sometimes|in:pending,processing,shipped,delivered,cancelled',
            'payment_status' => 'sometimes|in:pending,paid,failed,refunded',
        ]);

        // Restore stock when order is cancelled
        if ($request->status === 'cancelled' && $order->status !== 'cancelled') {
            foreach ($order->items as $item) {
                Product::where('id', $item->product_id)->increment('stock', $item->quantity);
            }
        }
        // Re-deduct stock if un-cancelling
        if ($order->status === 'cancelled' && $request->status && $request->status !== 'cancelled') {
            foreach ($order->items as $item) {
                Product::where('id', $item->product_id)->decrement('stock', $item->quantity);
            }
        }

        $order->update($request->only(['status', 'payment_status', 'notes']));
        return response()->json($order->load('user', 'items'));
    }

    public function destroy(Order $order)
    {
        $order->delete();
        return response()->json(['message' => 'Order deleted']);
    }
}
