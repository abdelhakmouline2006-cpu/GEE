<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Message;

class MessageController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        return response()->json(
            Message::where('receiver_id', $userId)
                ->orWhere('sender_id', $userId)
                ->with('sender', 'receiver')
                ->orderBy('date_envoi', 'desc')
                ->get()
        );
    }

    public function envoyer(Request $request)
    {
        $request->validate([
            'receiver_id' => 'required|integer',
            'contenu' => 'required|string'
        ]);

        $message = Message::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $request->receiver_id,
            'contenu' => $request->contenu
        ]);

        return response()->json($message->load('sender', 'receiver'), 201);
    }
}