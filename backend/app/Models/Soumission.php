<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Soumission extends Model
{
    protected $fillable = [
        'site_id', 'type_ressource', 'societe', 'mois',
        'montant', 'facture', 'statut', 'admin_id', 'date_validation'
    ];

    const CREATED_AT = 'date_soumission';
    const UPDATED_AT = null;

    public function site() {
        return $this->belongsTo(Site::class);
    }

    public function admin() {
        return $this->belongsTo(User::class, 'admin_id');
    }
}