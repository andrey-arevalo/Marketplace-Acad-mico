
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PublicacionService } from '../../services/publicacion.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ProductCardComponent
  ],
  templateUrl: './inicio.html',
  styleUrls: ['./inicio.css']
})
export class InicioComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private publicacionService = inject(PublicacionService);

  isAuthModalOpen: boolean = false;
  usuarioLogueado: string | null = null;
  isRegisterMode: boolean = false;
  isArticleModalOpen: boolean = false;

  loginEmail: string = '';
  loginPassword: string = '';
  showLoginPassword: boolean = false;
  loginMessage: string = '';

  registerName: string = '';
  registerEmail: string = '';
  registerPassword: string = '';
  registerPasswordConfirm: string = '';
  showRegisterPassword: boolean = false;
  showConfirmPassword: boolean = false;
  registerMessage: string = '';

  selectedCategory: string = 'all';
  selectedTab: string = 'all';

  items: any[] = [];
  filteredItems: any[] = [];

  newArticle = {
    title: '',
    price: null,
    category: '',
    subtitle: '',
    image: ''
  };

  ngOnInit(): void {
    this.usuarioLogueado = localStorage.getItem('usuario');

    this.authService.usuario$.subscribe({
      next: (user: any) => {
        if (user) {
          this.usuarioLogueado = typeof user === 'string'
            ? user
            : (user.nom_usu || user.nombre || user.email);
        }
      }
    });

    this.cargarPublicaciones();
  }

  cargarPublicaciones(): void {
    this.publicacionService.obtenerPublicaciones().subscribe({
      next: (response: any) => {
        const publicaciones = Array.isArray(response)
          ? response
          : (response.data || []);

        this.items = publicaciones
          .filter((pub: any) => pub.producto)
          .map((pub: any) => {
            const producto = pub.producto;
            const disponible =
              producto.tipo_publicacion?.toLowerCase() === 'venta';

            return {
              publicacionid: pub.publicacionid,
              productoid: producto.productoid,
              title: producto.nom_prod || 'Sin título',
              subtitle: producto.descripcion || 'Artículo de la comunidad',
              price: disponible ? Number(producto.precio) : null,
              oldPrice: null,
              category: String(producto.cat_prodid || 'all'),
              type: disponible ? 'venta' : 'intercambio',
              image: producto.img_prod
                ? `http://127.0.0.1:8000/storage/${producto.img_prod}`
                : 'assets/imgs/Iphone.webp',
              isFavorite: false
            };
          });

        this.applyFilters();
      },
      error: (err) => {
        console.error('Error al cargar publicaciones:', err);
        this.items = [];
        this.applyFilters();
      }
    });
  }

  irAPublicar(): void {
    const token = localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    const usuarioStorage = localStorage.getItem('usuario') ||
      localStorage.getItem('user');

    if (token || usuarioStorage || this.usuarioLogueado) {
      this.router.navigate(['/publicar']);
    } else {
      alert('Debes iniciar sesión para publicar un artículo.');
      this.abrirModal();
    }
  }

  abrirModal(): void {
    this.isAuthModalOpen = true;
  }

  openAuthModal(): void {
    this.isAuthModalOpen = true;
  }

  cerrarModal(): void {
    this.isAuthModalOpen = false;
  }

  onLogin(): void {
    console.log('Iniciando sesión...', this.loginEmail);
  }

  onRegister(): void {
    console.log('Registrando...', this.registerEmail);
  }

  onAddArticle(): void {
    console.log('Agregando artículo...', this.newArticle);
  }

  filterCategory(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  filterTab(tab: string): void {
    this.selectedTab = tab;
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredItems = this.items.filter(item => {
      const matchesCategory =
        this.selectedCategory === 'all' ||
        item.category === this.selectedCategory;

      let matchesTab = true;

      if (this.selectedTab === 'venta') {
        matchesTab = item.type === 'venta';
      } else if (this.selectedTab === 'intercambio') {
        matchesTab = item.type === 'intercambio';
      }

      return matchesCategory && matchesTab;
    });
  }
}
