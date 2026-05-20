<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if ($user && !$user->is_active) {
            return response()->json(['message' => 'Your account has been deactivated. Please contact support.', 'error' => 'account_deactivated'], 403);
        }

        return $next($request);
    }
}
