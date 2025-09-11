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

// Route::fallback(function () {
//     return redirect()->back();
// });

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
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->name('password.update');
});


Route::middleware('auth')->group(function () {
    Route::middleware('permission:create_order')->get('/home', [HomeController::class, 'index'])->name('home');


    Route::get('/private/images/items/{path}', function ($path) {
        $filePath = '/images/items/' . $path;
        
        if (!Storage::disk('private')->exists($filePath)) {
            abort(404);
        }

        return response()->file(Storage::disk('private')->path($filePath));
    });

    Route::middleware('role:super_admin')->group(function () {
        Route::get('/p', function () {
            return auth()->user()->getAllPermissions()->pluck('name');
        });
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Menu Routes
        Route::get('/menus', [MenuController::class, 'index'])->name('menus.index');
        Route::get('/menus/create', [MenuController::class, 'create'])->name('menus.create');
        Route::post('/menus', [MenuController::class, 'store'])->name('menus.store');
        Route::get('/menus/{id}/edit', [MenuController::class, 'edit'])->name('menus.edit');
        Route::put('/menus/{id}', [MenuController::class, 'update'])->name('menus.update');
        Route::delete('/menus/{id}', [MenuController::class, 'destroy'])->name('menus.destroy');

        // Category Routes
        Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::get('/categories/create', [CategoryController::class, 'create'])->name('categories.create');
        Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
        Route::get('/categories/{id}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
        Route::put('/categories/{id}', [CategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->name('categories.destroy');

        // Expense Routes
        Route::get('/expenses', [ExpenseController::class, 'index'])->name('expenses.index');
        Route::get('/expenses/create', [ExpenseController::class, 'create'])->name('expenses.create');
        Route::post('/expenses', [ExpenseController::class, 'store'])->name('expenses.store');
        Route::get('/expenses/{id}/edit', [ExpenseController::class, 'edit'])->name('expenses.edit');
        Route::put('/expenses/{id}', [ExpenseController::class, 'update'])->name('expenses.update');
        Route::delete('/expenses/{id}', [ExpenseController::class, 'destroy'])->name('expenses.destroy');

        // Stock Routes
        Route::get('/stocks', [StockController::class, 'index'])->name('stocks.index');
        Route::get('/stocks/create', [StockController::class, 'create'])->name('stocks.create');
        Route::post('/stocks', [StockController::class, 'store'])->name('stocks.store');
        Route::get('/stocks/{id}/edit', [StockController::class, 'edit'])->name('stocks.edit');
        Route::put('/stocks/{id}', [StockController::class, 'update'])->name('stocks.update');
        Route::delete('/stocks/{id}', [StockController::class, 'destroy'])->name('stocks.destroy');
        
        // History Routes
        Route::get('histories', [HistoryController::class, 'index'])->name('history.index');
        Route::delete('histories/{id}', [HistoryController::class, 'destroy'])->name('history.destroy');

        // Report Routes
        Route::get('reports/sales', [ReportController::class, 'sales'])->name('index.sales');
        Route::get('reports/expenses', [ReportController::class, 'expenses'])->name('index.expenses');

        //Member Routes
        Route::get('/members', [MemberController::class, 'index'])->name('members.index');
        Route::get('/members/create', [MemberController::class, 'create'])->name('members.create');
        Route::post('/members', [MemberController::class, 'store'])->name('members.store');
        Route::get('/members/{id}/edit', [MemberController::class, 'edit'])->name('members.edit');
        Route::put('/members/{id}', [MemberController::class, 'update'])->name('members.update');
        Route::delete('/members/{id}', [MemberController::class, 'destroy'])->name('members.destroy');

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

    Route::middleware('permission:create_staff')->group(function () {
        Route::get('/users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
    });
       

    Route::middleware('permission:update_staff')->group(function () {
        Route::get('/users/{id}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/users/{id}', [UserController::class, 'update'])->name('users.update');
    });

    Route::middleware('permission:delete_staff')->group(function () {
        Route::delete('/users/{id}', [UserController::class, 'destroy'])->name('users.destroy');
    });

    // Item Routes
    Route::middleware('permission:view_item')
        ->get('/items', [ItemController::class, 'index'])
        ->name('items.index');

    Route::middleware('permission:create_item')->group(function () {
        Route::get('/items/create', [ItemController::class, 'create'])->name('items.create');
        Route::post('/items', [ItemController::class, 'store'])->name('items.store');
    });

    Route::middleware('permission:update_item')->group(function () {
        Route::get('/items/{id}/edit', [ItemController::class, 'edit'])->name('items.edit');
        Route::put('/items/{id}', [ItemController::class, 'update'])->name('items.update');
    });

    Route::middleware('permission:delete_item')->delete('/items/{id}', [ItemController::class, 'destroy'])->name('items.destroy');

    // Order Routes
    Route::middleware('permission:view_order')->group(function () {
        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{id}', [OrderController::class, 'show'])->name('orders.show');
    });
  
    Route::middleware('permission:create_order')->group(function () {
        Route::get('/orders/create', [OrderController::class, 'create'])->name('orders.create');
        Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
    });


    Route::middleware('permission:update_order')->group(function () {
        Route::get('/orders/{id}/edit', [OrderController::class, 'edit'])->name('orders.edit');
        Route::put('/orders/{id}', [OrderController::class, 'update'])->name('orders.update');
    });

    Route::middleware('permission:delete_order')->delete('/orders/{id}', [OrderController::class, 'destroy'])->name('orders.destroy');
    Route::get('/orders/{id}/receipt', [OrderController::class, 'orderReceipt'])->name('orders.receipt');

    // Logout Route
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

});

