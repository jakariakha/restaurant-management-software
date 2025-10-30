<?php


use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\InstallController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return redirect()->route('login');
});

// Installation Routes
Route::get('/install', [InstallController::class, 'index'])->name('install');
Route::post('/install', [InstallController::class, 'store'])->name('install.store');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:auth-actions')->name('login.store');

    // Forgot Password Routes
    Route::get('/forgot-password', [AuthController::class, 'forgotPasswordForm'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLinkEmail'])->middleware('throttle:auth-actions')->name('password.email');

    // Reset Password Routes
    Route::get('/reset-password/{token}', [AuthController::class, 'resetPasswordForm'])->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->name('password.reset.update');
});


Route::middleware(['auth', 'auth.session'])->group(function () {
    Route::middleware('permission:create_order')->get('/home', [HomeController::class, 'index'])->name('home');

    // Serve item images
    Route::get('/private/images/items/{path}', function ($path) {
        $filePath = '/images/items/' . $path;
        
        if (!Storage::disk('private')->exists($filePath)) {
            abort(404);
        }

        return response()->file(Storage::disk('private')->path($filePath));
    });

    Route::middleware('role:super_admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Menu Routes
        Route::resource('/menus', MenuController::class);

        // Category Routes
        Route::resource('/categories', CategoryController::class);

        // Expense Routes
        Route::resource('/expenses', ExpenseController::class);
        
        // Stock Routes
        Route::resource('/stocks', StockController::class);

        // History Routes
        Route::group(['prefix' => 'histories'], function () {
            Route::get('/', [HistoryController::class, 'index'])->name('history.index');
            Route::delete('/{id}', [HistoryController::class, 'destroy'])->name('history.destroy');
        });

        // Report Routes
        Route::get('reports/sales', [ReportController::class, 'sales'])->name('index.sales');
        Route::get('reports/expenses', [ReportController::class, 'expenses'])->name('index.expenses');

        //Member Routes
        Route::resource('/members', MemberController::class);

        // Member Orders Route
        Route::get('/members/{mobile_number}/orders', [MemberController::class, 'memberOrders'])->name('members.orders');
        
        // Settings Routes
        Route::prefix('settings')->group(function () {
            Route::get('/', [SettingController::class, 'settings'])->name('settings');
            Route::put('/profile', [SettingController::class, 'updateProfile'])->name('profile.update');
            Route::put('/password', [SettingController::class, 'updatePassword'])->name('password.update');
        });
    });

     // User Routes
     Route::middleware('permission:view_staff')
        ->get('/users', [UserController::class, 'index'])
        ->name('users.index');

    Route::middleware('permission:create_staff')->prefix('users')->group(function () {
        Route::get('/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/', [UserController::class, 'store'])->name('users.store');
    });
       

    Route::middleware('permission:update_staff')->prefix('users')->group(function () {
        Route::get('/{id}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/{id}', [UserController::class, 'update'])->name('users.update');
    });
    
    Route::middleware('permission:delete_staff')->group(function () {
        Route::delete('/users/{id}', [UserController::class, 'destroy'])->name('users.destroy');
    });

    // Item Routes
    Route::middleware('permission:view_item')
        ->get('/items', [ItemController::class, 'index'])
        ->name('items.index');

    Route::middleware('permission:create_item')->prefix('items')->group(function () {
        Route::get('/create', [ItemController::class, 'create'])->name('items.create');
        Route::post('/', [ItemController::class, 'store'])->name('items.store');
    });

    Route::middleware('permission:update_item')->prefix('items')->group(function () {
        Route::get('/{id}/edit', [ItemController::class, 'edit'])->name('items.edit');
        Route::put('/{id}', [ItemController::class, 'update'])->name('items.update');
    });

    Route::middleware('permission:delete_item')->delete('/items/{id}', [ItemController::class, 'destroy'])->name('items.destroy');

    // Order Routes
    Route::middleware('permission:view_order')->prefix('orders')->group(function () {
        Route::get('/', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/{id}', [OrderController::class, 'show'])->name('orders.show');
        Route::get('/{id}/receipt', [OrderController::class, 'receipt'])->name('orders.receipt');
    });
  
    Route::middleware('permission:create_order')->group(function () {
        Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
    });

    Route::middleware('permission:update_order')->prefix('orders')->group(function () {
        Route::get('/{id}/edit', [OrderController::class, 'edit'])->name('orders.edit');
        Route::put('/{id}', [OrderController::class, 'update'])->name('orders.update');
    });

    Route::middleware('permission:delete_order')->delete('/orders/{id}', [OrderController::class, 'destroy'])->name('orders.destroy');

    // Logout Route
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

});

