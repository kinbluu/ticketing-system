<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AssetPhotoController extends Controller
{
    public function show(Asset $asset): StreamedResponse
    {
        Gate::authorize('view', $asset);

        $media = $asset->getFirstMedia('photos');

        abort_if($media === null, 404);

        return $media->toInlineResponse(request());
    }
}
