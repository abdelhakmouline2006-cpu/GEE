<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    public $timestamps = false;

    protected $fillable = [
        'nom', 'email', 'password', 'role', 'region_id', 'site_id'
    ];

    protected $hidden = [];

    public function region() {
        return $this->belongsTo(Region::class);
    }

    public function site() {
        return $this->belongsTo(Site::class);
    }
}