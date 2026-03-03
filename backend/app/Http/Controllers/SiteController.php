<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Soumission;
use App\Models\Envoi;
use App\Models\Caisse;
use Illuminate\Support\Facades\Storage;

class SiteController extends Controller
{
    // Get caisse balance
    public function maCaisse(Request $request)
{
    $siteId = $request->user()->site_id;
    $caisses = Caisse::where('site_id', $siteId)->get();
    return response()->json($caisses);
}

    // Get envois received by this site
    public function mesEnvois(Request $request)
    {
        return response()->json(
            Envoi::where('receiver_role', 'site')
                ->where('receiver_id', $request->user()->site_id)
                ->orderBy('date_envoi', 'desc')
                ->get()
        );
    }

    // Get soumissions for this site
    public function mesSoumissions(Request $request)
    {
        return response()->json(
            Soumission::where('site_id', $request->user()->site_id)
                ->orderBy('date_soumission', 'desc')
                ->get()
        );
    }

    // Submit a month
   public function soumettre(Request $request)
{
    $request->validate([
        'type_ressource' => 'required|in:eau,electricite',
        'societe' => 'required|string',
        'mois' => 'required|string',
        'montant' => 'required|numeric|min:1',
        'facture' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120'
    ]);

    $siteId = $request->user()->site_id;
    $type = $request->type_ressource;

    // Check previous month
    $mois = $request->mois;
    [$year, $month] = explode('-', $mois);
    $prevMonth = $month == 1
        ? ($year - 1) . '-12'
        : $year . '-' . str_pad($month - 1, 2, '0', STR_PAD_LEFT);

    $anyExists = \App\Models\Soumission::where('site_id', $siteId)
        ->where('type_ressource', $type)->exists();
    $prevExists = \App\Models\Soumission::where('site_id', $siteId)
        ->where('type_ressource', $type)
        ->where('mois', $prevMonth)->exists();

    if ($anyExists && !$prevExists) {
        return response()->json(['message' => 'Vous devez soumettre le mois précédent en premier.'], 422);
    }

    $facturePath = null;
    if ($request->hasFile('facture')) {
        $facturePath = $request->file('facture')->store('factures', 'public');
    }

    $soumission = \App\Models\Soumission::create([
        'site_id' => $siteId,
        'type_ressource' => $type,
        'societe' => $request->societe,
        'mois' => $mois,
        'montant' => $request->montant,
        'facture' => $facturePath,
        'statut' => 'en_attente'
    ]);

    // Deduct from caisse by type
    $caisse = \App\Models\Caisse::where('site_id', $siteId)
        ->where('type_ressource', $type)
        ->first();

    if ($caisse) {
        $caisse->solde -= $request->montant;
        $caisse->save();
    }

    return response()->json($soumission, 201);
}
}