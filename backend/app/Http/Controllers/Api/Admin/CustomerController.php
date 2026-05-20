<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Wishlist;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $query = User::where('role', 'customer')->withCount('orders');
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
        }
        return response()->json($query->latest()->paginate(15));
    }

    public function show(User $user)
    {
        $wishlist = Wishlist::with('product')
            ->where('user_id', $user->id)
            ->latest()
            ->get()
            ->map(fn($w) => $w->product)
            ->filter()
            ->values();

        return response()->json(array_merge($user->load('orders.items')->toArray(), ['wishlist' => $wishlist]));
    }

    public function update(Request $request, User $user)
    {
        $user->update($request->only(['name', 'email', 'phone']));
        return response()->json($user);
    }

    public function toggleStatus(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);
        return response()->json($user);
    }

    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(['message' => 'Customer deleted']);
    }
}
