import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ClaimAnalysis,
  ClaimSummary,
  AnalyticsSummary,
  StatusUpdateRequest
} from '../models/claim.models';

@Injectable({ providedIn: 'root' })
export class ClaimService {

  private readonly BASE = '/api/v1/claims';

  constructor(private http: HttpClient) {}

  /** Upload a PDF/TXT file */
  uploadDocument(file: File): Observable<ClaimAnalysis> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ClaimAnalysis>(`${this.BASE}/upload`, form);
  }

  /** Submit raw pasted text */
  analyzeText(text: string): Observable<ClaimAnalysis> {
    return this.http.post<ClaimAnalysis>(`${this.BASE}/analyze-text`, { text });
  }

  /** List all claims with optional filters */
  listClaims(status?: string, type?: string): Observable<ClaimSummary[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (type)   params = params.set('type', type);
    return this.http.get<ClaimSummary[]>(this.BASE, { params });
  }

  /** Get full analysis by claim DB id */
  getClaim(id: number): Observable<ClaimAnalysis> {
    return this.http.get<ClaimAnalysis>(`${this.BASE}/${id}`);
  }

  /** Update adjuster status */
  updateStatus(id: number, req: StatusUpdateRequest): Observable<ClaimSummary> {
    return this.http.patch<ClaimSummary>(`${this.BASE}/${id}/status`, req);
  }

  /** Delete a claim */
  deleteClaim(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BASE}/${id}`);
  }

  /** Analytics summary */
  getAnalytics(): Observable<AnalyticsSummary> {
    return this.http.get<AnalyticsSummary>(`${this.BASE}/analytics/summary`);
  }

  /** Health check */
  healthCheck(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.BASE}/health`);
  }
}
