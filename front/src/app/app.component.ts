import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from './cart.service';
import { WishlistService } from './wishlist.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="announcement">توصيلك لعالم جديد من الكتب يبدأ من هنا <span>✦</span></div>
    <header class="site-header">
      <a class="brand" routerLink="/" aria-label="رفّ، الصفحة الرئيسية"><span class="brand-mark">ر</span><span>رَفّ<small>كتب وأشياء جميلة</small></span></a>
      <nav class="main-nav" aria-label="القائمة الرئيسية">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">الرئيسية</a>
        <a routerLink="/products" routerLinkActive="active">كل المنتجات</a>
        <a [routerLink]="['/products']" [queryParams]="{ category: 'books' }">الكتب</a>
        <a [routerLink]="['/products']" [queryParams]="{ category: 'stationery' }">القرطاسية</a>
      </nav>
      <div class="header-actions"><a class="icon-link search-link" routerLink="/products" aria-label="البحث">⌕</a><a class="icon-link wishlist-link" routerLink="/favorites" aria-label="المفضلة">♡<b>{{ wishlist.count() }}</b></a><a class="icon-link cart-link" routerLink="/cart" aria-label="سلة التسوق">♧<b>{{ cart.count() }}</b></a><a class="admin-shortcut" routerLink="/admin">دخول الإدارة</a></div>
    </header>
    <main><router-outlet /></main>
    <footer class="site-footer"><div><a class="brand footer-brand" routerLink="/"> <span class="brand-mark">ر</span><span>رَفّ<small>مساحة لكل حكاية</small></span></a><p>كتب تختارها بقلبك، وقرطاسية تلهم يومك.</p></div><div><strong>تصفّح</strong><a routerLink="/products">كل المنتجات</a><a [routerLink]="['/products']" [queryParams]="{ category: 'books' }">الكتب</a><a [routerLink]="['/products']" [queryParams]="{ category: 'stationery' }">القرطاسية</a></div><div><strong>نحن هنا</strong><span>عمّان، الأردن</span><span>الأحد – الخميس · 9 ص – 6 م</span></div><div class="footer-end">© 2026 رَفّ · صُنع بحب للقرّاء</div></footer>
  `
})
export class AppComponent { constructor(readonly cart: CartService, readonly wishlist: WishlistService) {} }
