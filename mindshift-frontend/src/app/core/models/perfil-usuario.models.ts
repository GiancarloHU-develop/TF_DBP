export interface PerfilUsuario {
  id:               number;
  nombres:          string;
  apellido:         string;
  correo:           string;
  telefono?:        string;
  nivelCargaMental?: string;
  puntaje?:         number;
  historial?:       any[];
}
