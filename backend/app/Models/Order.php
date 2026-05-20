<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'user_id', 'status', 'subtotal', 'shipping',
        'tax', 'total', 'shipping_address', 'payment_method',
        'payment_status', 'notes'
    ];
    protected $casts = ['shipping_address' => 'array'];

    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(OrderItem::class); }

    protected static function boot() {
        parent::boot();
        static::creating(fn($order) => $order->order_number = $order->order_number ?? 'ORD-' . strtoupper(uniqid()));
    }
}
