import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface QuantityDTO {
  value: number;
  unit: string;
  measurementType: string;
}

export interface QuantityInputDTO {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

export interface QuantityResult {
  id: number;
  operation: string;
  thisValue: number;
  thisUnit: string;
  thisMeasurementType: string;
  thatValue: number;
  thatUnit: string;
  thatMeasurementType: string;
  resultValue: number | null;
  resultUnit: string;
  resultString: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class QuantityService {

  private baseUrl = `${environment.apiUrl}/api/v1/quantities`;

  constructor(private http: HttpClient) {}

  convert(input: QuantityInputDTO): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(`${this.baseUrl}/convert`, input);
  }

  compare(input: QuantityInputDTO): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(`${this.baseUrl}/compare`, input);
  }

  add(input: QuantityInputDTO): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(`${this.baseUrl}/add`, input);
  }

  subtract(input: QuantityInputDTO): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(`${this.baseUrl}/subtract`, input);
  }

  divide(input: QuantityInputDTO): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(`${this.baseUrl}/divide`, input);
  }

  getHistory(operation: string, page = 0, size = 10): Observable<PageResponse<QuantityResult>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<PageResponse<QuantityResult>>(
      `${this.baseUrl}/history/operation/${operation}`, { params }
    );
  }
}
