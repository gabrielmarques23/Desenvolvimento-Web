import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export interface TransactionInput {
  description: string;
  type: 'income' | 'expense';
  category: string;
  date: string;
  amount: number;
}
export interface Transaction extends TransactionInput {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}
@Injectable({ providedIn: 'root' })
export class TransactionService {
  private http = inject(HttpClient);
  private readonly url = '/api/transactions';
  list() {
    return this.http.get<Transaction[]>(this.url);
  }
  create(input: TransactionInput) {
    return this.http.post<Transaction>(this.url, input);
  }
  update(id: string, input: TransactionInput) {
    return this.http.put<Transaction>(`${this.url}/${id}`, input);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
