<?php

namespace App\Exceptions;

use Illuminate\Foundation\Configuration\Exceptions as Exceptions;
use Illuminate\Http\Request;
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

            // AuthenticationException → redirect to login
            if ($e instanceof AuthenticationException) {
                return redirect()->route('login')
                                 ->with('error', 'You must be logged in to access this resource.');
            }

            // ValidationException → let Inertia handle form errors
            if ($e instanceof ValidationException) {
                throw $e; // Laravel + Inertia will handle this automatically
            }

            // Determine status code
            $status = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 500;
            $message = 'Something went wrong. Please try again.';

            // Handle specific HTTP exceptions
            if ($e instanceof NotFoundHttpException) {
                $status = 404;
                $message = 'The page you are looking for could not be found.';
            } elseif ($e instanceof AccessDeniedHttpException || $e instanceof UnauthorizedException) {
                $status = 403;
                $message = 'You do not have permission to access this page.';

                $accessibleRoutes = getAccessibleRoutes();
                if (!empty($accessibleRoutes)) {
                    return redirect()->route($accessibleRoutes[0])->with('error', $message);
                }

                return redirect()->back()->with('error', $message);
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
                        $message = 'Page not found.';
                        break;
                    case 405:
                        $message = 'Method not allowed.';
                        break;
                    case 429:
                        $message = 'Too many requests. Please try again later.';
                        break;
                    case 500:
                        $message = 'Internal server error. Please try again later.';
                        break;
                    case 503:
                        $message = 'Service unavailable. Please try again later.';
                        break;
                    default:
                        $message = $e->getMessage() ?: $message;
                }
            }

            // For non-GET requests (forms, Inertia POST) → respond with flash message
            if ($request->method() !== 'GET') {
                return redirect()->back()->with('error', $message);
            }

            // For GET requests → render Inertia error page
            return Inertia::render('Error', [
                'status' => $status,
                'message' => $message,
            ])->toResponse($request);

        });
    }
}
