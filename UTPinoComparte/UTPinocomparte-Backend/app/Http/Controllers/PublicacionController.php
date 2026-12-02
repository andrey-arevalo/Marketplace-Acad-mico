<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Publication;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class PublicacionController
{
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'nom_prod' => 'required|string|max:150',
            'desc_prod' => 'nullable|string|max:300',
            'precio' => $request->estado === 'Disponible'
                ? 'required|numeric|min:0.01|max:1000'
                : 'nullable|numeric|min:0|max:1000',
            'stock' => 'required|integer|min:1',
            'cat_prodid' => 'required|integer',
            'estado' => 'required|in:Disponible,Intercambio',
            'motivo_intercambio' => $request->estado === 'Intercambio'
                ? 'required|string|max:250'
                : 'nullable|string|max:250',
            'img_prod' => 'required|image|max:5120'
        ]);

        $rutaImagen = null;

        if ($request->hasFile('img_prod')) {
            $rutaImagen = $request->file('img_prod')
                ->store('publicaciones', 'public');
        }

        try {
            DB::beginTransaction();

            $producto = Product::create([
                'nom_prod' => $request->nom_prod,
                'descripcion' => $request->desc_prod,
                'img_prod' => $rutaImagen,
                'precio' => $request->estado === 'Disponible'
                    ? $request->precio
                    : 0,
                'stock' => $request->stock,
                'estado' => $request->estado,
                'cat_prodid' => $request->cat_prodid,
                'tipo_publicacion' => $request->estado === 'Intercambio'
                    ? 'intercambio'
                    : 'venta',
                'usuarioid' => $user->usuarioid,
                'motivo_intercambio' => $request->estado === 'Intercambio'
                    ? $request->motivo_intercambio
                    : null
            ]);

            $publicacion = Publication::create([
                'fecha' => Carbon::now()->toDateString(),
                'hora' => Carbon::now()->toTimeString(),
                'estado' => 'Activo',
                'productoid' => $producto->productoid
            ]);

            DB::commit();

            return response()->json([
                'message' => '¡Publicación creada correctamente!',
                'publicacion' => $publicacion->load('producto')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            if ($rutaImagen) {
                Storage::disk('public')->delete($rutaImagen);
            }

            return response()->json([
                'message' => 'Error al crear publicación',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function misPublicaciones(Request $request)
    {
        $user = $request->user();

        $publicaciones = Publication::with('producto')
            ->whereHas('producto', function ($query) use ($user) {
                $query->where('usuarioid', $user->usuarioid);
            })
            ->orderBy('publicacionid', 'desc')
            ->get();

        return response()->json($publicaciones, 200);
    }

    public function show($id)
    {
        try {
            $publicacion = Publication::with('producto.usuario')
                ->where('publicacionid', $id)
                ->first();

            if (!$publicacion || !$publicacion->producto) {
                return response()->json([
                    'message' => 'Publicación no encontrada.'
                ], 404);
            }

            return response()->json($publicacion, 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al obtener la publicación.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        try {
            DB::beginTransaction();

            $publicacion = Publication::with('producto')
                ->where('publicacionid', $id)
                ->first();

            if (
                !$publicacion ||
                !$publicacion->producto ||
                (int) $publicacion->producto->usuarioid !== (int) $user->usuarioid
            ) {
                DB::rollBack();

                return response()->json([
                    'detalle' => 'Publicación no encontrada o no tienes permisos para eliminarla.'
                ], 404);
            }

            $producto = $publicacion->producto;

            if ($producto->img_prod) {
                Storage::disk('public')->delete($producto->img_prod);
            }

            $publicacion->delete();
            $producto->delete();

            DB::commit();

            return response()->json([
                'message' => 'Publicación eliminada correctamente.'
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'detalle' => 'Error al eliminar publicación: ' . $e->getMessage()
            ], 500);
        }
    }

    public function index()
    {
        try {
            $publicaciones = Publication::with('producto')
                ->orderBy('publicacionid', 'desc')
                ->get();

            return response()->json($publicaciones, 200);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error al obtener el catálogo',
                'detalle' => $e->getMessage()
            ], 500);
        }
    }
}
