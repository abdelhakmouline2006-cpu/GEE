<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Message;
use App\Models\User;

class MessageController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $messages = Message::with(['sender', 'receiver', 'soumission.site.region'])
            ->where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->orderBy('date_envoi', 'asc')
            ->get();

        // Group by conversation partner
        $conversations = [];
        foreach ($messages as $msg) {
            $partnerId = $msg->sender_id === $userId ? $msg->receiver_id : $msg->sender_id;
            if (!isset($conversations[$partnerId])) {
                $conversations[$partnerId] = [
                    'partner' => $msg->sender_id === $userId ? $msg->receiver : $msg->sender,
                    'messages' => [],
                    'last_message' => null,
                    'unread' => 0,
                ];
            }
            $conversations[$partnerId]['messages'][] = $msg;
            $conversations[$partnerId]['last_message'] = $msg;
        }

        return response()->json(array_values($conversations));
    }

    public function send(Request $request)
{
    try {
        $request->validate([
            'receiver_id' => 'required|integer',
            'contenu' => 'required|string',
            'soumission_id' => 'nullable|integer',
        ]);

        $message = Message::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $request->receiver_id,
            'contenu' => $request->contenu,
            'soumission_id' => $request->soumission_id ?? null,
            'date_envoi' => now(),
        ]);

        return response()->json($message->load(['sender', 'receiver', 'soumission.site']), 201);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
}
}