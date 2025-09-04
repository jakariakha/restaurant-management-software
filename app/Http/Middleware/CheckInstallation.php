<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Symfony\Component\HttpFoundation\Response;

class CheckInstallation
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (File::exists(storage_path('app/installed.lock'))) {
            if ($request->is('install') || $request->is('install/*')) {
                return redirect('/login')->with('error', 'Application already installed.');
            }
            return $next($request);
        }

         if ($request->is('install') || $request->is('install/*')) {
            return $next($request);
        }
        
        return redirect()->route('install');
    }
}
