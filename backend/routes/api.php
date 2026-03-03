<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\RegionController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Messages & Notifications (all roles)
    Route::get('/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'envoyer']);
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/lu', [NotificationController::class, 'marquerLu']);

    // Admin routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/regions', [AdminController::class, 'regions']);
        Route::get('/sites', [AdminController::class, 'sites']);
        Route::post('/envoyer', [AdminController::class, 'envoyerMontant']);
        Route::get('/soumissions', [AdminController::class, 'soumissions']);
        Route::put('/soumissions/{id}/valider', [AdminController::class, 'validerSoumission']);
        Route::get('/historique', [AdminController::class, 'historique']);
        Route::post('/utilisateurs', [AdminController::class, 'creerUtilisateur']);
        Route::post('/regions', [AdminController::class, 'creerRegion']);
        Route::post('/sites', [AdminController::class, 'creerSite']);
        Route::get('/users', [AdminController::class, 'users']);
    });

    // Region routes
    Route::middleware('role:region')->prefix('region')->group(function () {
        Route::get('/sites', [RegionController::class, 'mesSites']);
        Route::get('/envois', [RegionController::class, 'mesEnvois']);
        Route::post('/envoyer', [RegionController::class, 'envoyerMontant']);
        Route::get('/soumissions', [RegionController::class, 'soumissions']);
        Route::put('/soumissions/{id}/valider', [RegionController::class, 'validerSoumission']);
        Route::get('/envois-envoyes', [RegionController::class, 'envoisEnvoyes']);
        Route::get('/users', [RegionController::class, 'users']);
    });

    // Site routes
    Route::middleware('role:site')->prefix('site')->group(function () {
        Route::get('/caisse', [SiteController::class, 'maCaisse']);
        Route::get('/envois', [SiteController::class, 'mesEnvois']);
        Route::get('/soumissions', [SiteController::class, 'mesSoumissions']);
        Route::post('/soumettre', [SiteController::class, 'soumettre']);
    });
});