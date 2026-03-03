<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    protected $fillable = ['nom'];
    public $timestamps = false;

    public function sites() {
        return $this->hasMany(Site::class);
    }

    public function users() {
        return $this->hasMany(User::class);
    }
}