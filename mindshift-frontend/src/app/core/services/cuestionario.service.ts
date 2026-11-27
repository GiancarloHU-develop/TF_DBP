import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CuestionarioService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  obtenerPreguntas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/escenarios/`);
  }

  registrarIntento(idUsuario: number, puntuacionTotal: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/historial-tests/`, {
      idUsuario,
      puntuacion_total: puntuacionTotal
    });
  }

  obtenerHistorial(idUsuario: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/historial-tests/?idUsuario=${idUsuario}`);
  }

  eliminarIntento(idIntento: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/historial-tests/${idIntento}/`);
  }
}
