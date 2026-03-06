// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';
// import { KeycloakService } from '../services/keycloak.service';
//
// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//
//   constructor(private kc: KeycloakService) {}
//
//   intercept(req: HttpRequest<any>, next: HttpHandler) {
//
//     const token = this.kc.getToken();
//
//     const newReq = token
//       ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
//       : req;
//
//     return next.handle(newReq);
//   }
// }
