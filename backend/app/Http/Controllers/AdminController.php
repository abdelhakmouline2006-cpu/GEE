<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Region;
use App\Models\Site;
use App\Models\Envoi;
use App\Models\Soumission;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    // Get all regions with their sites
    public function regions()
    {
        return response()->json(Region::with('sites')->get());
    }

    // Get all sites
    public function sites()
    {
        return response()->json(Site::with('region')->get());
    }

    // Send amount to a region or site
    public function envoyerMontant(Request $request)
    {
        $request->validate([
            'receiver_role' => 'required|in:region,site',
            'receiver_id' => 'required|integer',
            'type_ressource' => 'required|in:eau,electricite',
            'mois' => 'required|string',
            'montant' => 'required|numeric|min:1'
        ]);

        $envoi = Envoi::create([
            'sender_role' => 'admin',
            'sender_id' => $request->user()->id,
            'receiver_role' => $request->receiver_role,
            'receiver_id' => $request->receiver_id,
            'type_ressource' => $request->type_ressource,
            'mois' => $request->mois,
            'montant' => $request->montant
        ]);

        // If sending to a site, update caisse
        if ($request->receiver_role === 'site') {
            $caisse = \App\Models\Caisse::firstOrCreate(
                ['site_id' => $request->receiver_id],
                ['solde' => 0]
            );
            $caisse->increment('solde', $request->montant);
        }

        return response()->json($envoi, 201);
    }

    // Get all submitted forms
    public function soumissions()
    {
        return response()->json(
            Soumission::with('site.region')->orderBy('date_soumission', 'desc')->get()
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

        // Notify the site user
        $siteUser = User::where('site_id', $soumission->site_id)->first();
        if ($siteUser) {
            \App\Models\Notification::create([
                'user_id' => $siteUser->id,
                'contenu' => "Votre soumission de {$soumission->mois} ({$soumission->type_ressource}) a été validée."
            ]);
        }

        return response()->json($soumission);
    }

    // Get envois history
    public function historique()
{
    $envois = \App\Models\Envoi::with(['sender'])->orderBy('date_envoi', 'desc')->get();
    
    $envois = $envois->map(function($envoi) {
        if ($envoi->receiver_role === 'region') {
            $region = \App\Models\Region::find($envoi->receiver_id);
            $envoi->receiver_nom = $region ? $region->nom : '—';
        } else {
            $site = \App\Models\Site::find($envoi->receiver_id);
            $envoi->receiver_nom = $site ? $site->nom : '—';
        }
        return $envoi;
    });
    
    return response()->json($envois);
}

    // Create a new user
    public function creerUtilisateur(Request $request)
    {
        $request->validate([
            'nom' => 'required|string',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6',
            'role' => 'required|in:admin,region,site',
            'region_id' => 'nullable|integer',
            'site_id' => 'nullable|integer'
        ]);

        $user = User::create([
            'nom' => $request->nom,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'region_id' => $request->region_id,
            'site_id' => $request->site_id
        ]);

        return response()->json($user, 201);
    }
    public function creerRegion(Request $request)
{
    $request->validate(['nom' => 'required|string']);
    $region = \App\Models\Region::create(['nom' => $request->nom]);
    return response()->json($region, 201);
}

public function creerSite(Request $request)
{
    $request->validate([
        'nom' => 'required|string',
        'region_id' => 'required|integer'
    ]);
    $site = \App\Models\Site::create(['nom' => $request->nom, 'region_id' => $request->region_id]);
    return response()->json($site, 201);
}
public function users()
{
    return response()->json(User::select('id', 'nom', 'role')->get());
}
}