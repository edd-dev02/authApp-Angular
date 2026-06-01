import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environments';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { AuthStatus, LoginResponse, User } from '../interfaces';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly baseUrl: string = environment.baseUrl;
  private http = inject( HttpClient );

  private _currentUser = signal<User | null>( null );
  private _authStatus = signal<AuthStatus>( AuthStatus.checking );

  // Exponer al mundo exterior sin el riesgo de modificar el estado de autenticación original
  public currentUser = computed( () => this._currentUser() );
  public authStatus = computed( () => this._authStatus() );

  constructor() { }

  public login(email: string, password: string): Observable<boolean> {

    const url = `${ this.baseUrl}/auth/login`;
    const body = { email, password };
      
    return this.http.post<LoginResponse>( url, body )
      .pipe(
        tap( ( {user, token} ) => {
          this._currentUser.set(user);
          this._authStatus.set(AuthStatus.authenticated);
          localStorage.setItem('token', token);
          console.log({user, token});
        } ),
        map( () => true ),

        // TODO: Errores
        catchError( err => {

          return throwError( () => err.error.message )

        } )
      )

    return of(true)
  }

}
