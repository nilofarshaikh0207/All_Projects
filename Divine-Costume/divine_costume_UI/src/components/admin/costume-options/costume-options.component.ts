import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AdminAddFormsComponent } from '../admin-add-forms/admin-add-forms.component';
import { AddProductComponent } from '../add-product/add-product.component';

@Component({
  selector: 'app-costume-options',
  standalone: true,
  imports: [CommonModule, AdminAddFormsComponent, AddProductComponent],
  templateUrl: './costume-options.component.html',
  styleUrls: ['./costume-options.component.css']
})
export class CostumeOptionsComponent implements OnInit {
  activeForm: 'category' | 'variant' | 'costume' = 'costume';

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['mode']) {
        this.activeForm = params['mode'];
      }
    });
  }

  showAddForm(formType: 'category' | 'variant' | 'costume'): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: formType },
      queryParamsHandling: 'merge'
    });
  }
  onSaved(formType: string): void {
    if (formType === 'category') {
      this.router.navigate(['/admin/manage-categories']);
    } else if (formType === 'variant') {
      this.router.navigate(['/admin/manage-variants']);
    } else if (formType === 'costume') {
      this.router.navigate(['/admin/manage-costumes']);
    }
  }

  onCancel(): void {
    // Navigate back to dashboard or previous page
    this.router.navigate(['/admin/dashboard']);
  }
}

