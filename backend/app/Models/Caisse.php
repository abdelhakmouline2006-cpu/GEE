<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Caisse extends Model
{
    public $timestamps = false;
    protected $fillable = ['site_id', 'type_ressource', 'solde'];
}