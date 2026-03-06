import { Component } from '@angular/core';
//import { KeycloakService } from '../../../services/keycloak.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.sass']
})
export class SidebarComponent {
  environment: any = environment;

//   constructor(private keycloakService: KeycloakService) { }
//
//   logout() {
//     this.keycloakService.logout();
//   }
}
