<?php
namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin user
        User::create([
            'name'     => 'Admin User',
            'email'    => 'admin@shoesstore.com',
            'password' => Hash::make('password'),
            'role'     => 'admin',
            'phone'    => '+1 555-0100',
        ]);

        // Customer users
        $customers = [
            ['name' => 'John Smith',    'email' => 'john@example.com'],
            ['name' => 'Emma Wilson',   'email' => 'emma@example.com'],
            ['name' => 'Michael Brown', 'email' => 'michael@example.com'],
            ['name' => 'Sarah Davis',   'email' => 'sarah@example.com'],
            ['name' => 'James Miller',  'email' => 'james@example.com'],
        ];
        foreach ($customers as $c) {
            User::create([
                'name' => $c['name'], 'email' => $c['email'],
                'password' => Hash::make('password'), 'role' => 'customer',
                'phone' => '+1 555-' . rand(1000, 9999),
            ]);
        }

        // Categories
        $categories = [
            ['name' => 'Running', 'slug' => 'running', 'description' => 'High-performance running shoes', 'image' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'],
            ['name' => 'Casual',  'slug' => 'casual',  'description' => 'Everyday casual footwear',      'image' => 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400'],
            ['name' => 'Sports',  'slug' => 'sports',  'description' => 'Athletic sports shoes',         'image' => 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=400'],
            ['name' => 'Formal',  'slug' => 'formal',  'description' => 'Elegant formal shoes',          'image' => 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=400'],
            ['name' => 'Boots',   'slug' => 'boots',   'description' => 'Durable boots for all seasons', 'image' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        $products = [
            ['category_id'=>1,'name'=>'AirFlex Pro Runner','brand'=>'NovaSole','price'=>149.99,'sale_price'=>119.99,'stock'=>50,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600','sizes'=>['7','8','9','10','11','12'],'colors'=>['#000000','#FF6B6B','#4ECDC4'],'rating'=>4.8,'reviews_count'=>124],
            ['category_id'=>1,'name'=>'SpeedDash Elite','brand'=>'FlexFoot','price'=>179.99,'sale_price'=>null,'stock'=>35,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600','sizes'=>['6','7','8','9','10','11'],'colors'=>['#FFFFFF','#2C3E50','#E74C3C'],'rating'=>4.6,'reviews_count'=>89],
            ['category_id'=>2,'name'=>'UrbanWalk Classic','brand'=>'StreetStep','price'=>89.99,'sale_price'=>69.99,'stock'=>80,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600','sizes'=>['6','7','8','9','10','11','12'],'colors'=>['#FFF','#8B4513','#808080'],'rating'=>4.5,'reviews_count'=>203],
            ['category_id'=>2,'name'=>'DriftSneak Comfort','brand'=>'CloudWalk','price'=>99.99,'sale_price'=>null,'stock'=>60,'is_featured'=>false,'featured_image'=>'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600','sizes'=>['7','8','9','10','11'],'colors'=>['#000','#FFF','#FFD700'],'rating'=>4.3,'reviews_count'=>156],
            ['category_id'=>3,'name'=>'PowerCourt Pro','brand'=>'GamePoint','price'=>129.99,'sale_price'=>109.99,'stock'=>45,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600','sizes'=>['7','8','9','10','11','12'],'colors'=>['#FF0000','#000080','#FFF'],'rating'=>4.7,'reviews_count'=>178],
            ['category_id'=>3,'name'=>'FlexTrain Cross','brand'=>'MaxFlex','price'=>109.99,'sale_price'=>null,'stock'=>55,'is_featured'=>false,'featured_image'=>'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600','sizes'=>['6','7','8','9','10'],'colors'=>['#333','#FF6B35','#87CEEB'],'rating'=>4.4,'reviews_count'=>92],
            ['category_id'=>4,'name'=>'Oxford Classic Leather','brand'=>'EleganceStep','price'=>249.99,'sale_price'=>199.99,'stock'=>25,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600','sizes'=>['7','8','9','10','11','12'],'colors'=>['#3D1C02','#000000'],'rating'=>4.9,'reviews_count'=>67],
            ['category_id'=>5,'name'=>'TrailBlazer Boots','brand'=>'MountainTrek','price'=>199.99,'sale_price'=>169.99,'stock'=>30,'is_featured'=>true,'featured_image'=>'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600','sizes'=>['7','8','9','10','11','12'],'colors'=>['#8B4513','#2C2C2C'],'rating'=>4.6,'reviews_count'=>145],
        ];

        foreach ($products as $p) {
            Product::create($p);
        }

    }
}
