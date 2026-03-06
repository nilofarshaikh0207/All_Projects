// import { Injectable } from '@angular/core';
// import Keycloak from 'keycloak-js';
// import { environment } from '../../environments/environment';
//
// @Injectable({ providedIn: 'root' })
// export class KeycloakService {
//
//   keycloak: any;
//
//   async init(): Promise<boolean> {
//
//     this.keycloak = new Keycloak({
//       url: environment.keycloakUrl,
//       realm: environment.keycloakRealm,
//       clientId: environment.keycloakClientId
//     });
//
//     const authenticated = await this.keycloak.init({
//       onLoad: 'login-required',
//       checkLoginIframe: false,
//       responseMode: 'fragment',
//       pkceMethod: 'S256'
//     });
//
//     if (authenticated) {
//       window.location.hash = '/layout';
//     }
//
//     return authenticated;
//   }
//
//   getToken() {
//     return this.keycloak?.token;
//   }
//
//   logout() {
//     this.keycloak?.logout();
//   }
// }
