<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $totalRevenue = Order::where('payment_status', 'paid')->sum('total');
        $totalOrders  = Order::count();
        $totalProducts = Product::count();
        $totalCustomers = User::where('role', 'customer')->count();

        $recentOrders = Order::with('user')->latest()->take(5)->get();

        $monthlySales = Order::where('payment_status', 'paid')
            ->selectRaw("DATE_FORMAT(created_at, '%b %Y') as month, SUM(total) as revenue, COUNT(*) as orders")
            ->groupByRaw("DATE_FORMAT(created_at, '%Y-%m')")
            ->orderByRaw("DATE_FORMAT(created_at, '%Y-%m')")
            ->get();

        $ordersByStatus = Order::selectRaw('status, count(*) as count')
            ->groupBy('status')->get();

        $topProducts = DB::table('order_items')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->selectRaw('products.id, products.name, products.featured_image, SUM(order_items.quantity) as sold, SUM(order_items.total) as revenue')
            ->groupBy('products.id', 'products.name', 'products.featured_image')
            ->orderByDesc('sold')->take(5)->get();

        return response()->json([
            'stats' => [
                'totalRevenue'   => $totalRevenue,
                'totalOrders'    => $totalOrders,
                'totalProducts'  => $totalProducts,
                'totalCustomers' => $totalCustomers,
            ],
            'recentOrders'   => $recentOrders,
            'monthlySales'   => $monthlySales,
            'ordersByStatus' => $ordersByStatus,
            'topProducts'    => $topProducts,
        ]);
    }
}
