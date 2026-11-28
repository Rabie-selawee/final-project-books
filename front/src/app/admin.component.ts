import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { Author, Category, Order, Product, Publisher, Review } from './models';
import { StoreApiService } from './store-api.service';

@Component({ selector: 'app-admin', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './admin.component.html' })
export class AdminComponent implements OnInit {
  private readonly api = inject(StoreApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  section = 'overview';
  authenticated = false;
  username = '';
  password = '';
  error = '';
  message = '';
  loading = false;
  products: Product[] = [];
  categories: Category[] = [];
  authors: Author[] = [];
  publishers: Publisher[] = [];
  reviews: Review[] = [];
  orders: Order[] = [];
  editingId: number | null = null;
  productForm: Partial<Product> = this.blankProduct();
  catalogName = '';
  catalogDescription = '';
  selectedCatalog = 'categories';

  ngOnInit(): void {
    this.authenticated = Boolean(localStorage.getItem('raff-admin-token'));
    this.route.paramMap.subscribe(params => { this.section = params.get('section') ?? 'overview'; this.catalogSection(); });
    if (this.authenticated) this.loadAll();
  }
  get pageTitle(): string {
    const names: Record<string, string> = { overview: 'نظرة عامة', products: 'إدارة المنتجات', orders: 'إدارة الطلبات', reviews: 'المراجعات', catalog: 'التصنيفات والموردون' };
    return names[this.section] ?? 'نظرة عامة';
  }
  get pendingOrders(): number { return this.orders.filter(o => /pending|جديد|معلق/i.test(o.orderStatus ?? '')).length; }
  get totalSales(): number { return this.orders.filter(o => /complete|delivered|تم|مكتمل/i.test(o.orderStatus ?? '')).reduce((sum,o) => sum + Number(o.totalAmount ?? 0),0); }
  get categorySales(): Array<{ name: string; amount: number }> {
    const totals = new Map<string, number>();
    for (const order of this.orders) for (const line of order.orderItems ?? []) {
      const product = line.product ?? this.products.find(p => p.productId === line.productId);
      const category = product?.category?.categoryName ?? this.categories.find(c => c.categoryId === product?.categoryId)?.categoryName ?? 'أخرى';
      totals.set(category, (totals.get(category) ?? 0) + Number(line.unitPrice) * Number(line.quantity));
    }
    if (!totals.size) for (const category of this.categories) totals.set(category.categoryName, 0);
    return [...totals].map(([name,amount]) => ({ name, amount })).sort((a,b) => b.amount-a.amount).slice(0,5);
  }
  get topRated(): Array<{ product: Product; rating: number; count: number }> {
    return this.products.filter(product => !/stationery|قرطاسية/i.test(product.productType ?? '')).map(product => {
      const productReviews = this.reviews.filter(r => r.productId === product.productId);
      const rating = productReviews.length ? productReviews.reduce((s,r) => s + Number(r.rating),0) / productReviews.length : 0;
      return { product, rating, count: productReviews.length };
    }).filter(item => item.count).sort((a,b) => b.rating-a.rating).slice(0,5);
  }
  private blankProduct(): Partial<Product> { return { title: '', description: '', coverImage: '', price: 0, stockQuantity: 0, isbn: '', publicationYear: undefined, productType: 'Book', categoryId: this.categories[0]?.categoryId ?? 1, authorId: null, publisherId: null, isFeatured: false, isNewArrival: false, isBestSeller: false }; }

  useDemoCredentials(): void { this.username = 'adminesraa'; this.password = 'esraa123'; this.error = ''; }

  login(): void {
    if (!this.username.trim() || !this.password) return;
    this.error = ''; this.loading = true;
    this.api.login(this.username.trim(), this.password).subscribe({
      next: token => { localStorage.setItem('raff-admin-token', typeof token === 'string' ? token : JSON.stringify(token)); this.authenticated = true; this.loading = false; void this.router.navigate(['/admin']); this.loadAll(); },
      error: () => { this.error = 'اسم المستخدم أو كلمة المرور غير صحيحة، أو تعذّر الاتصال بالخادم.'; this.loading = false; }
    });
  }
  logout(): void { localStorage.removeItem('raff-admin-token'); this.authenticated = false; void this.router.navigate(['/admin']); }
  private loadAll(): void {
    this.loading = true;
    forkJoin({ products: this.api.getProducts(), categories: this.api.getCategories().pipe(catchError(() => of([]))), authors: this.api.getAuthors().pipe(catchError(() => of([]))), publishers: this.api.getPublishers().pipe(catchError(() => of([]))), reviews: this.api.getReviews().pipe(catchError(() => of([]))), orders: this.api.getOrders().pipe(catchError(() => of([]))) }).subscribe({
      next: data => { this.products=data.products ?? []; this.categories=data.categories ?? []; this.authors=data.authors ?? []; this.publishers=data.publishers ?? []; this.reviews=data.reviews ?? []; this.orders=data.orders ?? []; this.loading=false; if (!this.productForm.categoryId && this.categories.length) this.productForm.categoryId=this.categories[0].categoryId; },
      error: () => { this.loading=false; this.error='تعذّر قراءة بيانات لوحة الإدارة. تأكد من تشغيل الـAPI وقاعدة البيانات.'; }
    });
  }
  openSection(section: string): void { void this.router.navigate(section === 'overview' ? ['/admin'] : ['/admin', section]); }
  editProduct(product: Product): void { this.editingId=product.productId; this.productForm={...product}; window.scrollTo({top:0,behavior:'smooth'}); }
  cancelEdit(): void { this.editingId=null; this.productForm=this.blankProduct(); }
  saveProduct(): void {
    if (!this.productForm.title?.trim() || !this.productForm.price || this.productForm.categoryId === undefined) return;
    this.loading=true; this.error='';
    const payload={ ...this.productForm, title:this.productForm.title.trim(), price:Number(this.productForm.price), stockQuantity:Number(this.productForm.stockQuantity ?? 0), categoryId:Number(this.productForm.categoryId), publicationYear:this.productForm.publicationYear ? Number(this.productForm.publicationYear) : null };
    const request=this.editingId ? this.api.updateProduct(this.editingId,payload) : this.api.createProduct(payload);
    request.subscribe({ next:()=>{this.loading=false;this.message=this.editingId?'تم تحديث المنتج':'تمت إضافة المنتج';this.cancelEdit();this.loadAll();}, error:()=>{this.loading=false;this.error='تعذّر حفظ المنتج. راجع الحقول وحاول مرة ثانية.';} });
  }
  deleteProduct(product: Product): void { if (!confirm(`حذف «${product.title}»؟`)) return; this.api.deleteProduct(product.productId).subscribe({next:()=>{this.message='تم حذف المنتج';this.loadAll();},error:()=>this.error='تعذّر حذف المنتج.'}); }
  updateStatus(order: Order, status: string): void { this.api.updateOrder(order.orderId,{...order,orderStatus:status}).subscribe({next:()=>{this.message='تم تحديث حالة الطلب';this.loadAll();},error:()=>this.error='تعذّر تحديث الطلب.'}); }
  catalogSection(): void { if (this.section === 'categories' || this.section === 'authors' || this.section === 'publishers') this.selectedCatalog=this.section; }
  get catalogItems(): Array<{id:number;name:string;description?:string|null}> {
    if (this.selectedCatalog==='authors') return this.authors.map(x=>({id:x.authorId,name:x.authorName,description:x.bio}));
    if (this.selectedCatalog==='publishers') return this.publishers.map(x=>({id:x.publisherId,name:x.publisherName,description:x.contactEmail}));
    return this.categories.map(x=>({id:x.categoryId,name:x.categoryName,description:x.description}));
  }
  productTitle(id: number): string { return this.products.find(product => product.productId === id)?.title ?? `منتج #${id}`; }
  addCatalogItem(): void {
    if (!this.catalogName.trim()) return;
    const payload=this.selectedCatalog==='categories'?this.api.createCategory({categoryName:this.catalogName.trim(),description:this.catalogDescription.trim()}):this.selectedCatalog==='authors'?this.api.createAuthor({authorName:this.catalogName.trim(),bio:this.catalogDescription.trim()}):this.api.createPublisher({publisherName:this.catalogName.trim(),contactEmail:this.catalogDescription.trim()});
    payload.subscribe({next:()=>{this.catalogName='';this.catalogDescription='';this.message='تمت الإضافة';this.loadAll();},error:()=>this.error='تعذّرت الإضافة.'});
  }
  deleteCatalogItem(id: number, name: string): void {
    if (!confirm(`حذف «${name}»؟`)) return;
    const call=this.selectedCatalog==='categories'?this.api.deleteCategory(id):this.selectedCatalog==='authors'?this.api.deleteAuthor(id):this.api.deletePublisher(id);
    call.subscribe({next:()=>this.loadAll(),error:()=>this.error='تعذّر الحذف. تأكد أن العنصر غير مرتبط بمنتجات.'});
  }
  saveOrderStatus(event: Event, order: Order): void { const select=event.target as HTMLSelectElement; this.updateStatus(order,select.value); }
}
