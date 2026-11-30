import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Author, Category, Order, OrderItem, Product, Publisher, Review } from './models';

@Injectable({ providedIn: 'root' })
export class StoreApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getProducts(): Observable<Product[]> { return this.http.get<Product[]>(`${this.base}/Product`); }
  getProduct(id: number): Observable<Product> { return this.http.get<Product>(`${this.base}/Product/GetById/${id}`); }
  createProduct(product: Partial<Product>): Observable<unknown> { return this.http.post(`${this.base}/Product`, product); }
  updateProduct(id: number, product: Partial<Product>): Observable<unknown> { return this.http.put(`${this.base}/Product/Update/${id}`, product); }
  deleteProduct(id: number): Observable<unknown> { return this.http.delete(`${this.base}/Product/Delete/${id}`); }

  getCategories(): Observable<Category[]> { return this.http.get<Category[]>(`${this.base}/Category`); }
  createCategory(value: Partial<Category>): Observable<unknown> { return this.http.post(`${this.base}/Category`, value); }
  deleteCategory(id: number): Observable<unknown> { return this.http.delete(`${this.base}/Category/Delete/${id}`); }
  getAuthors(): Observable<Author[]> { return this.http.get<Author[]>(`${this.base}/Author`); }
  createAuthor(value: Partial<Author>): Observable<unknown> { return this.http.post(`${this.base}/Author`, value); }
  deleteAuthor(id: number): Observable<unknown> { return this.http.delete(`${this.base}/Author/Delete/${id}`); }
  getPublishers(): Observable<Publisher[]> { return this.http.get<Publisher[]>(`${this.base}/Publisher`); }
  createPublisher(value: Partial<Publisher>): Observable<unknown> { return this.http.post(`${this.base}/Publisher`, value); }
  deletePublisher(id: number): Observable<unknown> { return this.http.delete(`${this.base}/Publisher/Delete/${id}`); }

  getReviews(): Observable<Review[]> { return this.http.get<Review[]>(`${this.base}/Review`); }
  getReviewsForProduct(id: number): Observable<Review[]> { return this.http.get<Review[]>(`${this.base}/Review/GetByProduct/${id}`); }
  createReview(value: Partial<Review>): Observable<unknown> { return this.http.post(`${this.base}/Review`, value); }
  getOrders(): Observable<Order[]> { return this.http.get<Order[]>(`${this.base}/Order/GetAllOrderItems`); }
  createOrder(value: Partial<Order>): Observable<{ orderId: number }> { return this.http.post<{ orderId: number }>(`${this.base}/Order`, value); }
  updateOrder(id: number, value: Partial<Order>): Observable<unknown> { return this.http.put(`${this.base}/Order/Update/${id}`, value); }
  createOrderItem(value: Partial<OrderItem>): Observable<unknown> { return this.http.post(`${this.base}/OrderItem`, value); }
  login(username: string, password: string): Observable<string> {
    // LoginController returns the JWT as a raw string, not a JSON object.
    return this.http.post(`${this.base}/Login`, { username, password }, { responseType: 'text' });
  }
}
