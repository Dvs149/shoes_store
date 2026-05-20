<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'category_id', 'name', 'slug', 'description', 'price', 'sale_price',
        'brand', 'sizes', 'colors', 'color_images', 'stock', 'featured_image',
        'is_featured', 'is_active', 'rating', 'reviews_count'
    ];

    protected $casts = [
        'sizes' => 'array',
        'colors' => 'array',
        'color_images' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'price' => 'float',
        'sale_price' => 'float',
    ];

    protected static function boot() {
        parent::boot();
        static::creating(fn($p) => $p->slug = $p->slug ?: Str::slug($p->name));
    }

    public function category() { return $this->belongsTo(Category::class); }
    public function images() { return $this->hasMany(ProductImage::class)->orderBy('sort_order'); }

    public function getCurrentPriceAttribute() {
        return $this->sale_price ?? $this->price;
    }
}
