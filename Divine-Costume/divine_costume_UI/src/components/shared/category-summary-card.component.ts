import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CategorySummary {
    categoryId: number;
    categoryName: string;
    totalVariants: number;
    totalCostumes: number;
    availableCount: number;
    rentedCount: number;
    utilizationPercentage: number;
}

@Component({
    selector: 'app-category-summary-card',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="category-card">
      <div class="category-header">
        <h4>{{ category.categoryName }}</h4>
        <span class="category-badge">{{ category.totalVariants }} Variants</span>
      </div>
      
      <div class="category-stats">
        <div class="stat-row">
          <div class="stat-item">
            <span class="stat-label">Total Costumes</span>
            <span class="stat-value">{{ category.totalCostumes }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Available</span>
            <span class="stat-value success">{{ category.availableCount }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Rented</span>
            <span class="stat-value warning">{{ category.rentedCount }}</span>
          </div>
        </div>
      </div>

      <div class="category-progress">
        <div class="progress-label">
          <span>Utilization</span>
          <span class="progress-percentage">{{ category.utilizationPercentage.toFixed(1) }}%</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar-fill" [style.width.%]="category.utilizationPercentage"></div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .category-card {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border-top: 4px solid #7A1F2A;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .category-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .category-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e9ecef;
    }

    .category-header h4 {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 700;
      color: #2d3748;
    }

    .category-badge {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: #fff;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .category-stats {
      flex: 1;
      margin-bottom: 1.25rem;
    }

    .stat-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 0.75rem;
      background: #f8fafc;
      border-radius: 8px;
    }

    .stat-label {
      font-size: 0.75rem;
      color: #718096;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 800;
      color: #2d3748;
    }

    .stat-value.success {
      color: #28a745;
    }

    .stat-value.warning {
      color: #ffc107;
    }

    .category-progress {
      margin-top: auto;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
    }

    .progress-label span:first-child {
      color: #718096;
      font-weight: 600;
    }

    .progress-percentage {
      color: #7A1F2A;
      font-weight: 700;
    }

    .progress-bar-container {
      height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #7A1F2A, #b91c1c);
      border-radius: 4px;
      transition: width 0.6s ease;
    }
  `]
})
export class CategorySummaryCardComponent {
    @Input() category!: CategorySummary;
}
