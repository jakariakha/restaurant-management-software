<?php

namespace App\Providers;

use Illuminate\Http\Request;
use Illuminate\Support\ServiceProvider;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // Define rate limiters
        RateLimiter::for('auth-actions', function (Request $request) {
            return Limit::perMinute(5)->by($request->email.$request->ip())
            ->response(function () use ($request) {
                return back()->with([
                    'error' => 'Too many requests. Please try again later.'
                ]);
            });
        });
    }
}
