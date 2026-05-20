<?php
namespace App\Http\Controllers\Api\Store;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')->where('is_active', true);

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('brand', 'like', "%{$request->search}%");
            });
        }
        if ($request->category) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category));
        }
        if ($request->brand) {
            $query->where('brand', $request->brand);
        }
        if ($request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }
        if ($request->sort === 'price_asc')  $query->orderBy('price');
        elseif ($request->sort === 'price_desc') $query->orderByDesc('price');
        elseif ($request->sort === 'newest')  $query->latest();
        elseif ($request->sort === 'popular') $query->orderByDesc('reviews_count');
        else $query->latest();

        return response()->json($query->paginate(12));
    }

    public function show(Product $product)
    {
        return response()->json($product->load('category', 'images'));
    }

    public function featured()
    {
        return response()->json(Product::with('category')->where('is_featured', true)->where('is_active', true)->take(8)->get());
    }

    public function categories()
    {
        return response()->json(Category::where('is_active', true)->withCount('products')->get());
    }
}
