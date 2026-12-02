
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UsuarioProducto {
  usuarioid?: number;
  nom_us?: string;
  correo?: string;
  foto?: string | null;
}

export interface Producto {
  productoid?: number;
  nom_prod: string;
  img_prod?: string | null;
  precio: number | string;
  stock: number;
  estado: string;
  cat_prodid: number;
  categoria?: string;
  descripcion?: string;
  tipo_publicacion?: string;
  usuarioid?: number;
  motivo_intercambio?: string;
  usuario?: UsuarioProducto;
}

export interface Publicacion {
  publicacionid: number;
  fecha?: string;
  hora?: string;
  estado: string;
  productoid: number;
  producto: Producto;
}

export interface ProductoPayload {
  nom_prod: string;
  img_prod?: string;
  precio: number;
  stock: number;
  estado: string;
  cat_prodid: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://127.0.0.1:8000/api/publicaciones';

  getProductos(): Observable<Publicacion[]> {
    return this.http.get<Publicacion[]>(this.apiUrl);
  }

  getProducto(id: number): Observable<Publicacion> {
    return this.http.get<Publicacion>(`${this.apiUrl}/${id}`);
  }

  crearProducto(producto: ProductoPayload | FormData): Observable<any> {
    const token = localStorage.getItem('token') ||
                  localStorage.getItem('auth_token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post<any>(this.apiUrl, producto, { headers });
  }

  actualizarProducto(
    id: number,
    producto: ProductoPayload | FormData
  ): Observable<any> {
    const token = localStorage.getItem('token') ||
                  localStorage.getItem('auth_token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      producto,
      { headers }
    );
  }

  eliminarProducto(id: number): Observable<void> {
    const token = localStorage.getItem('token') ||
                  localStorage.getItem('auth_token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { headers }
    );
  }

  getMisPublicaciones(): Observable<Publicacion[]> {
    const token = localStorage.getItem('token') ||
                  localStorage.getItem('auth_token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.get<Publicacion[]>(
      'http://127.0.0.1:8000/api/mis-publicaciones',
      { headers }
    );
  }

  eliminarPublicacion(id: number): Observable<any> {
    const token = localStorage.getItem('token') ||
                  localStorage.getItem('auth_token') || '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { headers }
    );
  }
}
