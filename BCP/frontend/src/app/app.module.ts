import { NgModule, APP_INITIALIZER } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';

import { HTTP_INTERCEPTORS } from '@angular/common/http';
// import { AuthInterceptor } from './interceptors/auth.interceptor';
// import { KeycloakService } from './services/keycloak.service';

// export function kcInitializer(kc: KeycloakService) {
//   return () => kc.init();
// }

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
  ],
  providers: [
//     {
//       provide: APP_INITIALIZER,
//       useFactory: kcInitializer,
//       deps: [KeycloakService],
//       multi: true
//     },
//     {
//       provide: HTTP_INTERCEPTORS,
//       useClass: AuthInterceptor,
//       multi: true
//     }
    ],
  bootstrap: [AppComponent]
})
export class AppModule { }
