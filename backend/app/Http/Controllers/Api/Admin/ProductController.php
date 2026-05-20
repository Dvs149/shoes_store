<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category');
        if ($request->search) {
            $query->where('name', 'like', "%{$request->search}%");
        }
        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }
        return response()->json($query->latest()->paginate(12));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string',
            'price'       => 'required|numeric|min:0',
            'category_id' => 'required|exists:categories,id',
            'stock'       => 'required|integer|min:0',
        ]);

        $product = Product::create([
            'category_id'    => $request->category_id,
            'name'           => $request->name,
            'slug'           => Str::slug($request->name) . '-' . uniqid(),
            'description'    => $request->description,
            'price'          => $request->price,
            'sale_price'     => $request->sale_price,
            'brand'          => $request->brand,
            'sizes'          => $request->sizes ?? [],
            'colors'         => $request->colors ?? [],
            'color_images'   => $request->color_images ?? [],
            'stock'          => $request->stock,
            'featured_image' => $request->featured_image,
            'is_featured'    => $request->is_featured ?? false,
            'is_active'      => $request->is_active ?? true,
        ]);

        return response()->json($product->load('category'), 201);
    }

    public function show(Product $product)
    {
        return response()->json($product->load('category', 'images'));
    }

    public function update(Request $request, Product $product)
    {
        $product->update($request->only([
            'category_id', 'name', 'description', 'price', 'sale_price',
            'brand', 'sizes', 'colors', 'color_images', 'stock', 'featured_image',
            'is_featured', 'is_active'
        ]));
        return response()->json($product->load('category'));
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return response()->json(['message' => 'Product deleted']);
    }
}
