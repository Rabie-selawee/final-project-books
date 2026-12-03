import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { catchError, filter, finalize, firstValueFrom, forkJoin, interval, of, Subscription, timeout } from 'rxjs';
import { CartService } from './cart.service';
import { Author, CartLine, Category, DEMO_PRODUCTS, Order, Product, Review } from './models';
import { StoreApiService } from './store-api.service';
import { WishlistService } from './wishlist.service';

@Component({
  selector: 'app-store', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './store.component.html',
  styleUrl: './store.component.css'
})
export class StoreComponent implements OnInit, OnDestroy {
  readonly String = String;
  private readonly api = inject(StoreApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private navigation?: Subscription;
  private catalogueRefresh?: Subscription;
  products: Product[] = [...DEMO_PRODUCTS];
  categories: Category[] = [...new Map(DEMO_PRODUCTS.map(product => [product.categoryId, product.category!])).values()];
  reviews: Review[] = [];
  selectedProduct?: Product;
  filteredProducts: Product[] = [];
  view = 'home';
  query = '';
  categoryFilter = '';
  publisherFilter = '';
  publicationYear = '';
  maxPrice = '';
  sortBy = 'featured';
  loading = true;
  apiOffline = false;
  authorDataUnavailable = false;
  notice = '';
  order?: Order;
  busy = false;
  reviewName = '';
  reviewText = '';
  reviewRating = 5;
  checkout = { customerName: '', phoneNumber: '', deliveryAddress: '', paymentMethod: 'Cash on Delivery' };

  ngOnInit(): void {
    this.load();
    this.navigation = this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => this.resolvePage());
    this.catalogueRefresh = interval(15000).subscribe(() => this.refreshProducts());
    this.resolvePage();
  }
  ngOnDestroy(): void { this.navigation?.unsubscribe(); this.catalogueRefresh?.unsubscribe(); }

  private load(): void {
    this.loading = true;
    let authorRequestFailed = false;
    forkJoin({
      products: this.api.getProducts().pipe(timeout({ first: 7000 })),
      categories: this.api.getCategories().pipe(timeout({ first: 7000 }), catchError(() => of([]))),
      authors: this.api.getAuthors().pipe(timeout({ first: 7000 }), catchError(() => { authorRequestFailed = true; return of([]); })),
      publishers: this.api.getPublishers().pipe(timeout({ first: 7000 }), catchError(() => of([]))),
      reviews: this.api.getReviews().pipe(timeout({ first: 7000 }), catchError(() => of([])))
    }).pipe(
      timeout({ first: 10000 }),
      finalize(() => { this.loading = false; })
    ).subscribe({
      next: data => {
        this.categories = data.categories ?? [];
        this.authorDataUnavailable = authorRequestFailed;
        const authors = new Map((data.authors ?? []).map(author => [author.authorId, author]));
        const publishers = new Map((data.publishers ?? []).map(publisher => [publisher.publisherId, publisher]));
        const categories = new Map(this.categories.map(category => [category.categoryId, category]));
        const reviews = new Map<number, Review[]>();
        for (const review of data.reviews ?? []) reviews.set(review.productId, [...(reviews.get(review.productId) ?? []), review]);
        const apiProducts = Array.isArray(data.products) ? data.products : [];
        this.apiOffline = apiProducts.length === 0;
        this.products = (apiProducts.length ? apiProducts : DEMO_PRODUCTS).map(product => ({ ...product, category: product.category ?? categories.get(product.categoryId) ?? DEMO_PRODUCTS.find(demo => demo.categoryId === product.categoryId)?.category, author: product.author ?? (product.authorId ? authors.get(product.authorId) ?? DEMO_PRODUCTS.find(demo => demo.authorId === product.authorId)?.author : undefined), publisher: product.publisher ?? (product.publisherId ? publishers.get(product.publisherId) : undefined), reviews: product.reviews?.length ? product.reviews : reviews.get(product.productId) ?? [] }));
        if (!this.categories.length) this.categories = [...new Map(this.products.map(product => [product.categoryId, product.category!]).filter((entry): entry is [number, Category] => Boolean(entry[1]))).values()];
        this.finishLoad();
      },
      error: error => {
        console.error('Unable to load the store catalogue from the API.', error);
        this.products = DEMO_PRODUCTS;
        this.categories = [...new Map(DEMO_PRODUCTS.map(p => [p.categoryId, p.category!])).values()];
        this.apiOffline = true;
        this.finishLoad();
      }
    });
  }
  private finishLoad(): void {
    this.loading = false;
    this.applyFilters();
    this.resolvePage();
    // Ensure async API completion removes the loader immediately, even when
    // the callback completes outside Angular's normal change-detection turn.
    this.changeDetector.detectChanges();
  }
  private refreshProducts(): void {
    if (this.busy || this.view === 'detail' || this.view === 'checkout') return;
    this.api.getProducts().pipe(timeout({ first: 7000 }), catchError(() => of([]))).subscribe(rows => {
      if (!rows.length) return;
      const previous = new Map(this.products.map(product => [product.productId, product]));
      this.products = rows.map(product => {
        const old = previous.get(product.productId);
        return { ...product, category: product.category ?? old?.category, author: product.author ?? old?.author, publisher: product.publisher ?? old?.publisher, reviews: product.reviews?.length ? product.reviews : old?.reviews ?? [] };
      });
      this.applyFilters();
      this.changeDetector.detectChanges();
    });
  }
  private resolvePage(): void {
    const path = this.router.url.split('?')[0].replace(/\/$/, '') || '/';
    this.view = path === '/' ? 'home' : path === '/products' ? 'catalog' : path === '/favorites' ? 'favorites' : path === '/cart' ? 'cart' : path === '/checkout' ? 'checkout' : path === '/order-confirmation' ? 'confirmation' : path.startsWith('/products/') ? 'detail' : path.startsWith('/authors/') ? 'author' : 'home';
    if (this.view === 'detail') {
      const id = Number(path.split('/').pop());
      this.selectedProduct = this.products.find(p => p.productId === id);
      if (this.selectedProduct) this.api.getReviewsForProduct(id).subscribe({ next: rows => this.reviews = rows ?? [], error: () => this.reviews = this.selectedProduct?.reviews ?? [] });
    }
    if (this.view === 'author') {
      const id = Number(path.split('/').pop()); this.filteredProducts = this.products.filter(p => p.authorId === id);
    }
    if (this.view === 'confirmation') this.order = this.readLastOrder();
    const queryCategory = new URLSearchParams(this.router.url.split('?')[1] ?? '').get('category');
    this.categoryFilter = queryCategory ?? '';
    this.applyFilters();
  }
  applyFilters(): void {
    const q = this.query.trim().toLocaleLowerCase();
    const selectedCategory = this.categoryFilter;
    let rows = this.products.filter(p => {
      const haystack = `${p.title} ${p.author?.authorName ?? ''} ${p.isbn ?? ''}`.toLocaleLowerCase();
      const isStationery = /stationery|قرطاسية/i.test(p.productType ?? '') || /قرطاسية/.test(p.category?.categoryName ?? '');
      const categoryName = p.category?.categoryName ?? this.categories.find(c => c.categoryId === p.categoryId)?.categoryName ?? '';
      const categoryMatch = !selectedCategory || (selectedCategory === 'books' ? !isStationery : selectedCategory === 'stationery' ? isStationery : String(p.categoryId) === selectedCategory || categoryName === selectedCategory);
      return (!q || haystack.includes(q)) && categoryMatch
        && (!this.publisherFilter || String(p.publisherId ?? '') === this.publisherFilter)
        && (!this.publicationYear || String(p.publicationYear ?? '') === this.publicationYear)
        && (!this.maxPrice || p.price <= Number(this.maxPrice));
    });
    if (this.sortBy === 'price-low') rows = [...rows].sort((a,b) => a.price-b.price);
    if (this.sortBy === 'price-high') rows = [...rows].sort((a,b) => b.price-a.price);
    if (this.sortBy === 'name') rows = [...rows].sort((a,b) => a.title.localeCompare(b.title, 'ar'));
    if (this.view !== 'author') this.filteredProducts = rows;
  }
  get featured(): Product[] { const marked = this.products.filter(p => p.isFeatured); return (marked.length ? marked : this.products).slice(0, 4); }
  get arrivals(): Product[] { const marked = this.products.filter(p => p.isNewArrival); return (marked.length ? marked : [...this.products].reverse()).slice(0, 4); }
  get bestSellers(): Product[] { const marked = this.products.filter(p => p.isBestSeller); return (marked.length ? marked : this.products).slice(0, 4); }
  get favoriteProducts(): Product[] { return this.products.filter(product => this.wishlist.contains(product.productId)); }
  get uniquePublishers(): Array<{ id: number; name: string }> {
    return [...new Map(this.products.filter(p => p.publisherId && p.publisher?.publisherName).map(p => [p.publisherId!, { id: p.publisherId!, name: p.publisher!.publisherName }])).values()];
  }
  get uniqueYears(): number[] { return [...new Set(this.products.map(p => p.publicationYear).filter((year): year is number => Boolean(year)))].sort((a,b) => b-a); }
  get averageRating(): number { return this.reviews.length ? this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length : 0; }
  ratingFor(product: Product): number { const rows = product.reviews ?? []; return rows.length ? rows.reduce((sum, review) => sum + Number(review.rating), 0) / rows.length : 0; }
  get initials(): string { return (this.selectedProduct?.author?.authorName ?? 'كتاب').slice(0, 1); }
  productImage(product: Product): string {
    const cover = product.coverImage?.trim();
    if (cover && /^(https?:\/\/|data:image\/|\/)/i.test(cover)) return cover;
    return 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=640&q=85';
  }
  useImageFallback(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) return;
    image.dataset['fallbackApplied'] = 'true';
    image.src = '/book-cover-placeholder.svg';
  }
  useHeroFallback(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset["fallbackApplied"]) return;
    image.dataset["fallbackApplied"] = "true";
    image.src = "/hero-library.svg";
  }
  add(product: Product): void { if (product.stockQuantity < 1) { this.flash('هذا المنتج غير متوفر حاليًا'); return; } this.cart.add(product); this.flash('انضاف المنتج إلى سلّتك'); }
  toggleFavorite(product: Product): void { this.flash(this.wishlist.toggle(product.productId) ? 'انضاف المنتج إلى المفضلة' : 'انشال المنتج من المفضلة'); }
  goToProduct(product: Product): void { void this.router.navigate(['/products', product.productId]); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  authorLink(author: Author | null | undefined): void { if (author) void this.router.navigate(['/authors', author.authorId]); }
  private flash(message: string, tone: 'info' | 'success' | 'error' = 'info'): void {
    this.notice = message;
    document.documentElement.style.setProperty('--notice-bg', tone === 'success' ? '#2f7650' : tone === 'error' ? '#a84f4b' : '#26392c');
    window.setTimeout(() => this.notice = '', 3200);
  }
  quantityChange(line: CartLine, event: Event): void { const input = event.target as HTMLInputElement; this.cart.setQuantity(line.product.productId, Number(input.value)); }

  submitReview(): void {
    if (!this.selectedProduct || !this.reviewName.trim() || !this.reviewText.trim() || this.reviewRating < 1 || this.reviewRating > 5) return;
    this.busy = true;
    const review = { productId: this.selectedProduct.productId, product: { productId: this.selectedProduct.productId }, customerName: this.reviewName.trim(), rating: this.reviewRating, comments: this.reviewText.trim(), reviewDate: new Date().toISOString() };
    this.api.createReview(review).subscribe({
      next: () => { this.reviews = [{ ...review }, ...this.reviews]; this.reviewName = ''; this.reviewText = ''; this.flash('تم إرسال تقييمك بنجاح', 'success'); this.busy = false; },
      error: () => { this.flash(this.apiOffline ? 'الـAPI غير متاح الآن؛ تعذّر حفظ التقييم' : 'تعذّر إرسال التقييم، جرّب مرة أخرى', 'error'); this.busy = false; }
    });
  }

  async placeOrder(): Promise<void> {
    if (!this.checkout.customerName.trim() || !this.checkout.phoneNumber.trim() || !this.checkout.deliveryAddress.trim() || !this.cart.lines().length || this.busy) return;
    const lines = this.cart.lines();
    const orderPayload: Partial<Order> = { customerName: this.checkout.customerName.trim(), phoneNumber: this.checkout.phoneNumber.trim(), deliveryAddress: this.checkout.deliveryAddress.trim(), paymentMethod: 'Cash on Delivery', orderStatus: 'Pending', totalAmount: this.cart.total(), orderDate: new Date().toISOString(), orderItems: lines.map(line => ({ orderId: 0, productId: line.product.productId, quantity: line.quantity, unitPrice: line.product.price })) };
    this.busy = true;
    try {
      const response = await firstValueFrom(
        this.api.createOrder(orderPayload).pipe(timeout({ first: 15000 }))
      ) as { orderId: number };
      this.order = { ...(orderPayload as Order), orderId: Number(response.orderId), orderItems: lines.map(line => ({ orderId: Number(response.orderId), productId: line.product.productId, quantity: line.quantity, unitPrice: line.product.price, product: line.product })) };
      localStorage.setItem('raff-last-order', JSON.stringify(this.order));
      this.cart.clear();
      this.busy = false;
      void this.router.navigate(['/order-confirmation']);
    } catch {
      this.busy = false;
      this.changeDetector.detectChanges();
      this.flash('تعذّر تأكيد الطلب. تأكد من الاتصال وحاول مرة أخرى.', 'error');
    }
  }
  private readLastOrder(): Order | undefined { try { return JSON.parse(localStorage.getItem('raff-last-order') ?? 'null') as Order | undefined; } catch { return undefined; } }
}

