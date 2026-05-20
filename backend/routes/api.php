<?php
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\Store;
use Illuminate\Support\Facades\Route;

// Auth routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Public store routes
Route::get('/products',            [Store\ProductController::class, 'index']);
Route::get('/products/featured',   [Store\ProductController::class, 'featured']);
Route::get('/products/{product}',  [Store\ProductController::class, 'show']);
Route::get('/categories',          [Store\ProductController::class, 'categories']);

// Authenticated customer routes
Route::middleware(['jwt.auth', 'user.active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    Route::get('/profile',             [Store\ProfileController::class, 'show']);
    Route::put('/profile',             [Store\ProfileController::class, 'update']);
    Route::post('/profile/password',   [Store\ProfileController::class, 'changePassword']);

    Route::get('/wishlist',               [Store\WishlistController::class, 'index']);
    Route::post('/wishlist/{product}',    [Store\WishlistController::class, 'toggle']);

    Route::get('/orders',              [Store\OrderController::class, 'index']);
    Route::post('/orders',             [Store\OrderController::class, 'store']);
    Route::get('/orders/{order}',      [Store\OrderController::class, 'show']);
    Route::post('/orders/{order}/cancel', [Store\OrderController::class, 'cancel']);
});

// Admin routes
Route::middleware(['jwt.auth', 'user.active', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard',           [Admin\DashboardController::class, 'index']);

    Route::apiResource('/categories',  Admin\CategoryController::class);
    Route::apiResource('/products',    Admin\ProductController::class);
    Route::apiResource('/orders',      Admin\OrderController::class)->except(['store']);
    Route::get('/customers',                          [Admin\CustomerController::class, 'index']);
    Route::get('/customers/{user}',                   [Admin\CustomerController::class, 'show']);
    Route::put('/customers/{user}',                   [Admin\CustomerController::class, 'update']);
    Route::patch('/customers/{user}/toggle-status',   [Admin\CustomerController::class, 'toggleStatus']);
    Route::delete('/customers/{user}',                [Admin\CustomerController::class, 'destroy']);
});
