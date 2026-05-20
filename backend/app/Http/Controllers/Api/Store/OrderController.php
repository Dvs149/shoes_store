<?php
namespace App\Http\Controllers\Api\Store;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with('items.product')->where('user_id', Auth::id())->latest()->get();
        return response()->json($orders);
    }

    public function store(Request $request)
    {
        $request->validate([
            'items'                        => 'required|array|min:1',
            'items.*.product_id'           => 'required|exists:products,id',
            'items.*.quantity'             => 'required|integer|min:1',
            'items.*.size'                 => 'nullable|string',
            'items.*.color'                => 'nullable|string',
            'shipping_address'             => 'required|array',
            'shipping_address.full_name'   => 'required|string',
            'shipping_address.phone'       => 'required|string',
            'shipping_address.address_line1' => 'required|string',
            'shipping_address.city'        => 'required|string',
            'shipping_address.state'       => 'required|string',
            'shipping_address.zip_code'    => 'required|string',
        ]);

        return DB::transaction(function () use ($request) {
            $subtotal = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, "'{$product->name}' only has {$product->stock} item(s) in stock.");
                }

                $price = $product->sale_price ?? $product->price;
                $total = $price * $item['quantity'];
                $subtotal += $total;

                $product->decrement('stock', $item['quantity']);

                $itemsData[] = [
                    'product_id'    => $product->id,
                    'product_name'  => $product->name,
                    'product_image' => $product->featured_image,
                    'size'          => $item['size'] ?? null,
                    'color'         => $item['color'] ?? null,
                    'quantity'      => $item['quantity'],
                    'price'         => $price,
                    'total'         => $total,
                ];
            }

            $shipping = $subtotal >= 100 ? 0 : 9.99;
            $tax = $subtotal * 0.08;
            $total = $subtotal + $shipping + $tax;

            $order = Order::create([
                'user_id'          => Auth::id(),
                'subtotal'         => $subtotal,
                'shipping'         => $shipping,
                'tax'              => $tax,
                'total'            => $total,
                'shipping_address' => $request->shipping_address,
                'payment_method'   => $request->payment_method ?? 'cod',
                'notes'            => $request->notes,
            ]);

            $order->items()->createMany($itemsData);

            return response()->json($order->load('items'), 201);
        });
    }

    public function show(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($order->load('items.product'));
    }

    public function cancel(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        if (!in_array($order->status, ['pending', 'processing'])) {
            return response()->json(['message' => 'Order cannot be cancelled at this stage.'], 422);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                Product::where('id', $item->product_id)->increment('stock', $item->quantity);
            }
            $order->update(['status' => 'cancelled']);
        });

        return response()->json($order->fresh()->load('items'));
    }
}
