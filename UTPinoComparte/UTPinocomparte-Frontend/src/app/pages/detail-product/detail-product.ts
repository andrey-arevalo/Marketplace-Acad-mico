
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService, Producto, Publicacion } from '../../services/product.service';

@Component({
  selector: 'app-detailproduct',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './detail-product.html',
  styleUrls: ['./detail-product.css']
})
export class DetailProductComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);

  producto: Producto | null = null;
  publicacion: Publicacion | null = null;

  loading: boolean = true;
  errorMessage: string = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.errorMessage = 'La publicación solicitada no es válida.';
      this.loading = false;
      return;
    }

    this.cargarProducto(id);
  }

  cargarProducto(id: number): void {
    this.productService.getProducto(id).subscribe({
      next: (response: Publicacion) => {
        this.publicacion = response;
        this.producto = response.producto;

        this.loading = false;
      },
      error: (error) => {
        console.error('Error al obtener publicación:', error);

        this.errorMessage = 'No se pudo encontrar el producto.';
        this.loading = false;
      }
    });
  }

  get autorId(): number | null {
    return this.producto?.usuario?.usuarioid ?? null;
  }

  get autorNombre(): string {
    return this.producto?.usuario?.nom_us || 'Usuario';
  }

  get autorFoto(): string | null {
    return this.formatearUrlImagen(
      this.producto?.usuario?.foto
    );
  }

  get descripcionProducto(): string {
    return this.producto?.descripcion || '';
  }

  irAPerfilPublico(): void {
    if (this.autorId) {
      this.router.navigate(['/perfil-publico', this.autorId]);
    }
  }

  enviarMensajeAlAutor(): void {
  if (!this.autorId) return;

  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token');

  if (!token) {
    this.router.navigate(['/login'], {
      queryParams: {
        returnUrl: `/chat?destinatarioId=${this.autorId}`
      }
    });
    return;
  }

  this.router.navigate(['/chat'], {
    queryParams: {
      destinatarioId: this.autorId,
      nombre: this.autorNombre,
      foto: this.producto?.usuario?.foto || ''
    }
  });
}

  formatearUrlImagen(ruta?: string | null): string | null {
    if (!ruta) return null;

    if (
      ruta.startsWith('http://') ||
      ruta.startsWith('https://') ||
      ruta.startsWith('assets/')
    ) {
      return ruta;
    }

    return `http://127.0.0.1:8000/storage/${ruta}`;
  }

  volver(): void {
    this.router.navigate(['/']);
  }

  eliminarProducto(): void {
    if (!this.publicacion?.publicacionid) return;

    const confirmar = confirm(
      '¿Estás seguro de que deseas eliminar esta publicación?'
    );

    if (!confirmar) return;

    this.productService
      .eliminarPublicacion(this.publicacion.publicacionid)
      .subscribe({
        next: () => {
          alert('Publicación eliminada correctamente.');
          this.router.navigate(['/']);
        },
        error: (error) => {
          console.error('Error al eliminar:', error);
          this.errorMessage = 'No se pudo eliminar la publicación.';
        }
      });
  }
}
