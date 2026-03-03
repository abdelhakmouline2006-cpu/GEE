<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Site extends Model
{
    protected $fillable = ['nom', 'region_id'];
    public $timestamps = false;

    public function region() {
        return $this->belongsTo(Region::class);
    }

    public function caisse() {
        return $this->hasMany(Caisse::class);
    }

    public function soumissions() {
        return $this->hasMany(Soumission::class);
    }
}