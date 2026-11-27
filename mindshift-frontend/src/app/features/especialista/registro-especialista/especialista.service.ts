import { environment } from '../../../../environments/environment';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EspecialistaService {
  private http = inject(HttpClient);

private apiUrl = `${environment.apiUrl}/profesionales/`;
  obtenerEspecialistas(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  registrarEspecialista(datosMedico: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, datosMedico);
  }
}
