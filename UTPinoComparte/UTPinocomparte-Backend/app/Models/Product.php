<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = 'producto';
    protected $primaryKey = 'productoid';
    public $timestamps = false;

    protected $fillable = [
        'nom_prod',
        'descripcion',
        'precio',
        'cat_prodid',
        'stock',
        'img_prod',
        'estado',
        'tipo_publicacion',
        'usuarioid',
        'motivo_intercambio'
    ];

    public function publicaciones()
    {
        return $this->hasMany(
            Publication::class,
            'productoid',
            'productoid'
        );
    }

    public function usuario()
    {
        return $this->belongsTo(
            User::class,
            'usuarioid',
            'usuarioid'
        );
    }
}
