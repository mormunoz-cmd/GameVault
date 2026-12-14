import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';


export interface PostItem {
  id?: string | number;
  title: string;
  body: string;
  userId?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ApiRestService {
 private readonly apiUrl = environment.apiUrl;
  private readonly cacheKey = 'gamevault_posts_cache';

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse) {
    const mensaje =
      error.error instanceof ErrorEvent
        ? `Error de cliente: ${error.error.message}`
        : `Error del servidor (${error.status || 'sin conexión'}): ${error.message}`;
    return throwError(() => new Error(mensaje));
  }

  guardarPostsEnCache(posts: PostItem[]): void {
    try {
      localStorage.setItem(this.cacheKey, JSON.stringify(posts));
    } catch {
      
    }
  }

  obtenerPostsDesdeCache(): PostItem[] {
    try {
      const raw = localStorage.getItem(this.cacheKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  getPosts(): Observable<PostItem[]> {
    return this.http
      .get<PostItem[]>(`${this.apiUrl}/posts`, this.httpOptions)
      .pipe(retry(1), catchError(this.handleError));
  }

  getPostById(id: string | number): Observable<PostItem> {
    return this.http
      .get<PostItem>(`${this.apiUrl}/posts/${id}`, this.httpOptions)
      .pipe(retry(1), catchError(this.handleError));
  }

  createPost(post: PostItem): Observable<PostItem> {
    return this.http
      .post<PostItem>(`${this.apiUrl}/posts`, post, this.httpOptions)
      .pipe(retry(1), catchError(this.handleError));
  }

  updatePost(id: string | number, post: PostItem): Observable<PostItem> {
    return this.http
      .put<PostItem>(`${this.apiUrl}/posts/${id}`, post, this.httpOptions)
      .pipe(retry(1), catchError(this.handleError));
  }

  deletePost(id: string | number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/posts/${id}`, this.httpOptions)
      .pipe(retry(1), catchError(this.handleError));
  }
}