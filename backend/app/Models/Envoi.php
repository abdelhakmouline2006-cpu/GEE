<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Envoi extends Model
{
    protected $fillable = [
        'sender_role', 'sender_id', 'receiver_role',
        'receiver_id', 'type_ressource', 'mois', 'montant'
    ];

    public $timestamps = false;
    const CREATED_AT = 'date_envoi';
    const UPDATED_AT = null;

    public function sender() {
        return $this->belongsTo(User::class, 'sender_id');
    }
}