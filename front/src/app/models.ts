export interface Product {
  productId: number;
  title: string;
  description?: string | null;
  coverImage?: string | null;
  price: number;
  stockQuantity: number;
  isbn?: string | null;
  publicationYear?: number | null;
  productType?: string | null;
  isFeatured?: boolean | null;
  isNewArrival?: boolean | null;
  isBestSeller?: boolean | null;
  categoryId: number;
  authorId?: number | null;
  publisherId?: number | null;
  author?: Author | null;
  category?: Category | null;
  publisher?: Publisher | null;
  reviews?: Review[] | null;
}

export interface Category {
  categoryId: number;
  categoryName: string;
  description?: string | null;
}

export interface Author { authorId: number; authorName: string; bio?: string | null; products?: Product[]; }
export interface Publisher { publisherId: number; publisherName: string; contactEmail?: string | null; phone?: string | null; }
export interface Review { reviewId?: number; productId: number; customerName?: string | null; rating: number; comments?: string | null; reviewDate?: string | null; product?: Partial<Product> | null; }
export interface OrderItem { orderItemId?: number; orderId: number; productId: number; quantity: number; unitPrice: number; product?: Product; }
export interface Order { orderId: number; customerName: string; phoneNumber: string; deliveryAddress: string; orderStatus?: string | null; paymentMethod?: string | null; totalAmount?: number | null; orderDate?: string | null; orderItems?: OrderItem[] | null; }
export interface CartLine { product: Product; quantity: number; }

export const DEMO_PRODUCTS: Product[] = [
  { productId: 1, title: 'فن اللامبالاة', description: 'كتاب يساعدك على اختيار ما يستحق اهتمامك فعلًا.', coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=640&q=85', price: 8.5, stockQuantity: 12, isbn: '9780062457714', publicationYear: 2016, productType: 'Book', isFeatured: true, isBestSeller: true, categoryId: 1, authorId: 1, author: { authorId: 1, authorName: 'مارك مانسون' }, category: { categoryId: 1, categoryName: 'روايات وكتب' } },
  { productId: 2, title: 'مئة عام من العزلة', description: 'تحفة أدبية من أدب أمريكا اللاتينية.', coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=640&q=85', price: 11, stockQuantity: 8, isbn: '9780060883287', publicationYear: 1967, productType: 'Book', isNewArrival: true, categoryId: 1, authorId: 2, author: { authorId: 2, authorName: 'غابرييل غارسيا ماركيز' }, category: { categoryId: 1, categoryName: 'روايات وكتب' } },
  { productId: 3, title: 'العادات الذرية', description: 'خطوات صغيرة تصنع تغييرًا كبيرًا.', coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=640&q=85', price: 9.75, stockQuantity: 15, isbn: '9780735211292', publicationYear: 2018, productType: 'Book', isBestSeller: true, categoryId: 2, authorId: 3, author: { authorId: 3, authorName: 'جيمس كلير' }, category: { categoryId: 2, categoryName: 'تطوير الذات' } },
  { productId: 4, title: 'دفتر ملاحظات يومي', description: 'ورق ناعم وغلاف أنيق لأفكارك اليومية.', coverImage: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=640&q=85', price: 3.25, stockQuantity: 24, productType: 'Stationery', isNewArrival: true, categoryId: 4, category: { categoryId: 4, categoryName: 'قرطاسية' } },
  { productId: 5, title: 'قلم حبر كلاسيكي', description: 'قلم عملي بكتابة ناعمة وتصميم مريح.', coverImage: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=640&q=85', price: 2.5, stockQuantity: 18, productType: 'Stationery', categoryId: 4, category: { categoryId: 4, categoryName: 'قرطاسية' } },
  { productId: 6, title: 'الأب الغني والأب الفقير', description: 'رؤى عملية في الثقافة المالية وإدارة المال.', coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=640&q=85', price: 10, stockQuantity: 6, isbn: '9781612680194', publicationYear: 1997, productType: 'Book', isFeatured: true, categoryId: 3, authorId: 4, author: { authorId: 4, authorName: 'روبرت كيوساكي' }, category: { categoryId: 3, categoryName: 'أعمال ومعرفة' } }
];
