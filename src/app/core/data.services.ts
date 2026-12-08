import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import {
  Account,
  Category,
  CreateAccountRequest,
  CreateCategoryRequest,
  ContributeRequest,
  CategoryBreakdownItem,
  CreateTransactionRequest,
  IncomeVsExpense,
  MonthlySummary,
  FinancialGoal,
  GoalContribution,
  GoalRelease,
  ReleaseRequest,
  SaveGoalRequest,
  PagedResult,
  Transaction,
  TransactionFilter,
  UpdateAccountRequest,
  UpdateCategoryRequest,
} from './models';

export interface CreatedResource {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class AccountsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/accounts`;

  list(): Observable<Account[]> {
    return this.http.get<Account[]>(this.url);
  }

  create(request: CreateAccountRequest): Observable<CreatedResource> {
    return this.http.post<CreatedResource>(this.url, request);
  }

  update(id: string, request: UpdateAccountRequest): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, request);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/categories`;

  list(): Observable<Category[]> {
    return this.http.get<Category[]>(this.url);
  }

  create(request: CreateCategoryRequest): Observable<CreatedResource> {
    return this.http.post<CreatedResource>(this.url, request);
  }

  update(id: string, request: UpdateCategoryRequest): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, request);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class TransactionsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/transactions`;

  list(filter: TransactionFilter): Observable<PagedResult<Transaction>> {
    let params = new HttpParams()
      .set('pageNumber', filter.pageNumber)
      .set('pageSize', filter.pageSize);
    if (filter.fromDate) params = params.set('fromDate', filter.fromDate);
    if (filter.toDate) params = params.set('toDate', filter.toDate);
    if (filter.categoryId) params = params.set('categoryId', filter.categoryId);
    if (filter.type) params = params.set('type', filter.type);
    return this.http.get<PagedResult<Transaction>>(this.url, { params });
  }

  create(request: CreateTransactionRequest): Observable<CreatedResource> {
    return this.http.post<CreatedResource>(this.url, request);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class GoalsService {
  private readonly http = inject(HttpClient);
  private readonly goalsUrl = `${API_BASE_URL}/financial-goals`;

  list(): Observable<FinancialGoal[]> {
    return this.http.get<FinancialGoal[]>(this.goalsUrl);
  }

  create(request: SaveGoalRequest): Observable<string> {
    return this.http.post<string>(this.goalsUrl, request);
  }

  update(id: string, request: SaveGoalRequest): Observable<void> {
    return this.http.put<void>(`${this.goalsUrl}/${id}`, request);
  }

  archive(id: string): Observable<void> {
    return this.http.post<void>(`${this.goalsUrl}/${id}/archive`, {});
  }

  contributions(goalId: string): Observable<GoalContribution[]> {
    return this.http.get<GoalContribution[]>(`${API_BASE_URL}/goal-contributions/${goalId}`);
  }

  contribute(request: ContributeRequest): Observable<GoalContribution> {
    return this.http.post<GoalContribution>(`${API_BASE_URL}/goal-contributions`, request);
  }

  release(request: ReleaseRequest): Observable<GoalRelease> {
    return this.http.post<GoalRelease>(`${API_BASE_URL}/goal-contribution-release`, request);
  }
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/reports`;

  incomeVsExpense(fromDate: string, toDate: string): Observable<IncomeVsExpense> {
    const params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate);
    return this.http.get<IncomeVsExpense>(`${this.url}/income-vs-expense`, { params });
  }

  monthlySummary(year: number): Observable<MonthlySummary[]> {
    const params = new HttpParams().set('year', year);
    return this.http.get<MonthlySummary[]>(`${this.url}/monthly-summery`, { params });
  }

  categoryBreakdown(fromDate: string, toDate: string): Observable<CategoryBreakdownItem[]> {
    const params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate);
    return this.http.get<CategoryBreakdownItem[]>(`${this.url}/category-breakdown`, { params });
  }
}
