<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    public $timestamps = false;
    protected $fillable = ['sender_id', 'receiver_id', 'contenu', 'soumission_id', 'date_envoi'];

    public function sender() {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function receiver() {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    public function soumission() {
        return $this->belongsTo(Soumission::class);
    }
}