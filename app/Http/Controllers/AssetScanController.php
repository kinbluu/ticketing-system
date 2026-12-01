<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AssetScanController extends Controller
{
    /**
     * Menerjemahkan hasil scan QR menjadi tautan detail aset setelah pemeriksaan
     * izin baca (AST-05).
     */
    public function lookup(Request $request): JsonResponse
    {
        $code = strtoupper(trim((string) $request->query('code', '')));

        $asset = $code === '' ? null : Asset::query()->where('code', $code)->first();

        if ($asset === null) {
            return response()->json(['message' => 'Kode aset tidak dikenal.'], 404);
        }

        Gate::authorize('view', $asset);

        return response()->json([
            'code' => $asset->code,
            'name' => $asset->name,
            'url' => route('assets.show', $asset->code),
        ]);
    }
}
