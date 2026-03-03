<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Envoi;
use App\Models\Soumission;
use App\Models\User;
use App\Models\Caisse;
use App\Models\Notification;

class RegionController extends Controller
{
    // Get sites under this region
    public function mesSites(Request $request)
    {
        $user = $request->user();
        return response()->json(
            \App\Models\Site::where('region_id', $user->region_id)->get()
        );
    }

    // Get envois received by this region
    public function mesEnvois(Request $request)
    {
        $user = $request->user();
        return response()->json(
            Envoi::where('receiver_role', 'region')
                ->where('receiver_id', $user->region_id)
                ->orderBy('date_envoi', 'desc')
                ->get()
        );
    }

    // Send amount to a site
    public function envoyerMontant(Request $request)
{
    $request->validate([
        'site_id' => 'required|integer',
        'type_ressource' => 'required|in:eau,electricite',
        'mois' => 'required|string',
        'montant' => 'required|numeric|min:1'
    ]);

    $envoi = \App\Models\Envoi::create([
        'sender_role' => 'region',
        'sender_id' => $request->user()->id,
        'receiver_role' => 'site',
        'receiver_id' => $request->site_id,
        'type_ressource' => $request->type_ressource,
        'mois' => $request->mois,
        'montant' => $request->montant
    ]);

    try {
        $caisse = \App\Models\Caisse::where('site_id', $request->site_id)
            ->where('type_ressource', $request->type_ressource)
            ->first();

        if (!$caisse) {
            $caisse = new \App\Models\Caisse();
            $caisse->site_id = $request->site_id;
            $caisse->type_ressource = $request->type_ressource;
            $caisse->solde = 0;
            $caisse->save();
        }

        $caisse->solde += $request->montant;
        $caisse->save();
    } catch (\Exception $e) {
        return response()->json(['message' => $e->getMessage()], 500);
    }

    return response()->json($envoi, 201);
}
    // Get soumissions from sites in this region
    public function soumissions(Request $request)
    {
        $user = $request->user();
        $siteIds = \App\Models\Site::where('region_id', $user->region_id)->pluck('id');

        return response()->json(
            Soumission::with('site')
                ->whereIn('site_id', $siteIds)
                ->orderBy('date_soumission', 'desc')
                ->get()
        );
    }

    // Validate a soumission
    public function validerSoumission(Request $request, $id)
    {
        $soumission = Soumission::findOrFail($id);
        $soumission->update([
            'statut' => 'validee',
            'admin_id' => $request->user()->id,
            'date_validation' => now()
        ]);

        $siteUser = User::where('site_id', $soumission->site_id)->first();
        if ($siteUser) {
            Notification::create([
                'user_id' => $siteUser->id,
                'contenu' => "Votre soumission de {$soumission->mois} ({$soumission->type_ressource}) a été validée."
            ]);
        }

        return response()->json($soumission);
    }
    public function users(Request $request)
{
    $user = $request->user();
    $siteIds = \App\Models\Site::where('region_id', $user->region_id)->pluck('id');
    $users = \App\Models\User::select('id', 'nom', 'role')
        ->where(function($q) use ($user, $siteIds) {
            $q->where('role', 'admin')
              ->orWhereIn('site_id', $siteIds);
        })
        ->where('id', '!=', $user->id)
        ->get();
    return response()->json($users);
}
public function envoisEnvoyes(Request $request)
{
    $user = $request->user();
    return response()->json(
        Envoi::where('sender_role', 'region')
            ->where('sender_id', $user->id)
            ->orderBy('date_envoi', 'desc')
            ->get()
    );
}
}