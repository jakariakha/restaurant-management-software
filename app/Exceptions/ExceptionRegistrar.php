<?php

namespace App\Exceptions;

use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect; // Add this import
use Inertia\Inertia;
use Throwable;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Spatie\Permission\Exceptions\UnauthorizedException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Validation\ValidationException;

class ExceptionRegistrar
{
    public function handle(Exceptions $exceptions): void
    {
        $exceptions->render(function (Throwable $e, Request $request) {
            // Get status code
            $status = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 500;
            
            // Default message
            $message = 'Something went wrong. Please try again.';
            
            // Custom messages for specific exceptions
            if ($e instanceof NotFoundHttpException) {
                $status = 404;
                $message = 'The page you are looking for could not be found.';
            } elseif ($e instanceof AccessDeniedHttpException) {
                $status = 403;
                $message = 'Access denied. You do not have permission to access this resource.';
            } elseif ($e instanceof UnauthorizedException) {
                $status = 403;
                $message = 'You do not have the required permissions to perform this action.';
            } elseif ($e instanceof AuthenticationException) {
                $status = 401;
                $message = 'You must be logged in to access this resource.';
            } elseif ($e instanceof ValidationException) {
                $status = 422;
                $message = 'The provided data is invalid. Please check your input and try again.';
            } elseif ($e instanceof HttpException) {
                switch ($status) {
                    case 400:
                        $message = 'Bad request. Please check your input.';
                        break;
                    case 401:
                        $message = 'Unauthorized. Please login to continue.';
                        break;
                    case 403:
                        $message = 'Forbidden. You do not have access to this resource.';
                        break;
                    case 404:
                        $message = 'Page not found. The requested resource does not exist.';
                        break;
                    case 405:
                        $message = 'Method not allowed for this resource.';
                        break;
                    case 429:
                        $message = 'Too many requests. Please slow down and try again later.';
                        break;
                    case 500:
                        $message = 'Internal server error. Please try again later.';
                        break;
                    case 503:
                        $message = 'Service unavailable. Please try again later.';
                        break;
                    default:
                        $message = $e->getMessage() ?: 'An error occurred.';
                }
            }
            
            // For non-GET requests, redirect back with error
            if ($status == 403 || $request->method() !== 'GET') {
                return Redirect::back()->with('error', $message);
            }

            // For GET requests, render error page
            return Inertia::render('Error', [
                'message' => $message,
                'status' => $status
            ])->toResponse($request);
        });
    }
}