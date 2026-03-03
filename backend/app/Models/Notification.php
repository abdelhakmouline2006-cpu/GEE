<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = ['user_id', 'contenu', 'lu'];

    const CREATED_AT = 'date_creation';
    const UPDATED_AT = null;
}