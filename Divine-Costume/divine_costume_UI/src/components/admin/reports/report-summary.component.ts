import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ReportService,
  ReportSummaryMetrics,
  CategorySummaryDto,
  TopCategoryDto,
  SizeDistributionDto,
  VariantSummaryDto
} from '../../../services/report.service';
import { MetricCardComponent } from '../../shared/metric-card.component';
import { CategorySummaryCardComponent, CategorySummary } from '../../shared/category-summary-card.component';
import { HorizontalBarChartComponent, BarChartData } from '../../shared/horizontal-bar-chart.component';

type SummaryTab = 'dashboard' | 'categories' | 'variant' | 'costume' | 'by-size';

@Component({
  selector: 'app-report-summary',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MetricCardComponent,
    CategorySummaryCardComponent,
    HorizontalBarChartComponent
  ],
  template: `
    <div class="report-summary-container">

      <!-- Tab Navigation -->
      <div class="tab-navigation">
        <button 
          class="tab-btn" 
          [class.active]="activeTab === 'dashboard'"
          (click)="switchTab('dashboard')">
          <i class="bi bi-speedometer2"></i>
          Dashboard
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeTab === 'categories'"
          (click)="switchTab('categories')">
          <i class="bi bi-grid-3x3-gap"></i>
          Categories
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeTab === 'variant'"
          (click)="switchTab('variant')">
          <i class="bi bi-palette"></i>
          Variant
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeTab === 'costume'"
          (click)="switchTab('costume')">
          <i class="bi bi-tag"></i>
          Costume
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeTab === 'by-size'"
          (click)="switchTab('by-size')">
          <i class="bi bi-rulers"></i>
          By Size
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading summary data...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="!isLoading && errorMessage" class="error-state">
        <i class="bi bi-exclamation-triangle"></i>
        <p>{{ errorMessage }}</p>
        <button class="btn-retry" (click)="loadData()">Try Again</button>
      </div>

      <!-- Dashboard Tab -->
      <div *ngIf="!isLoading && !errorMessage && activeTab === 'dashboard'" class="tab-content">
        <!-- KPI Metrics -->
        <div class="metrics-grid">
          <app-metric-card
            [value]="metrics.totalCostumes"
            label="Total Costumes"
            iconClass="bi bi-box-seam"
            variant="primary">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.availableCount"
            label="Available Costumes"
            iconClass="bi bi-check-circle"
            variant="success">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.rentedCount"
            label="Rented Costumes"
            iconClass="bi bi-calendar-check"
            variant="warning">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.totalCategories"
            label="Total Categories"
            iconClass="bi bi-grid-3x3-gap"
            variant="info">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.totalVariants"
            label="Total Variants"
            iconClass="bi bi-palette"
            variant="primary">
          </app-metric-card>
        </div>

        <!-- Analytics Section -->
        <div class="analytics-section">
          <div class="analytics-row">
            <!-- Top Categories -->
            <div class="analytics-card">
              <app-horizontal-bar-chart
                title="Top 5 Categories"
                [chartData]="topCategoriesChartData">
              </app-horizontal-bar-chart>
            </div>

            <!-- Size Distribution -->
            <div class="analytics-card">
              <app-horizontal-bar-chart
                title="Size Distribution"
                [chartData]="sizeDistributionChartData">
              </app-horizontal-bar-chart>
            </div>
          </div>
        </div>

        <!-- Category Summary Cards -->
        <div class="section-header">
          <h3>Category-wise Summary</h3>
          <p>Detailed breakdown by category</p>
        </div>
        <div class="category-grid">
          <app-category-summary-card
            *ngFor="let category of categorySummaries"
            [category]="category">
          </app-category-summary-card>
        </div>
      </div>

      <!-- Categories Tab -->
      <div *ngIf="!isLoading && !errorMessage && activeTab === 'categories'" class="tab-content">
        <div class="section-header">
          <h3>All Categories</h3>
        </div>
        <div class="category-grid">
          <app-category-summary-card
            *ngFor="let category of categorySummaries"
            [category]="category">
          </app-category-summary-card>
        </div>
      </div>

      <!-- Variant Tab -->
      <div *ngIf="!isLoading && !errorMessage && activeTab === 'variant'" class="tab-content">
        <div class="section-header-flex">
          <div class="header-titles">
            <h3>Variant Insights</h3>
            <p>Performance and utilization of specific costume designs</p>
          </div>
          <div class="header-actions">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input type="text" [(ngModel)]="variantSearchTerm" (input)="filterVariants()" placeholder="Filter variants...">
            </div>
          </div>
        </div>

        <!-- Top Variants Chart (New) -->
        <div class="analytics-section" *ngIf="!variantSearchTerm">
          <app-horizontal-bar-chart
            title="Top Performing Variants (by Utilization %)"
            [chartData]="topVariantsChartData">
          </app-horizontal-bar-chart>
        </div>

        <div class="variant-grid">
          <div *ngFor="let variant of filteredVariantSummaries" class="variant-card">
            <div class="variant-header">
              <div class="variant-title-group">
                <h4>{{ variant.variantDescription }}</h4>
                <span class="variant-category-badge">{{ variant.categoryName }}</span>
              </div>
              <div class="variant-count-badge">
                <span class="count">{{ variant.totalCostumes }}</span>
                <span class="label">Units</span>
              </div>
            </div>
            
            <div class="variant-stats-grid">
              <div class="stat-mini-pill success">
                <i class="bi bi-check-circle-fill"></i>
                <span>{{ variant.availableCount }} Avail</span>
              </div>
              <div class="stat-mini-pill warning">
                <i class="bi bi-clock-fill"></i>
                <span>{{ variant.rentedCount }} Rent</span>
              </div>
              <div class="stat-mini-pill info">
                <i class="bi bi-percent"></i>
                <span>{{ variant.utilizationPercentage.toFixed(1) }}% Utl</span>
              </div>
            </div>

            <div class="variant-progress">
              <div class="progress-bar-container">
                <div class="progress-bar-fill" [style.width.%]="variant.utilizationPercentage"></div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="filteredVariantSummaries.length === 0" class="empty-state">
          <i class="bi bi-search"></i>
          <p>No variants match your search filter</p>
        </div>
      </div>

      <!-- Costume Tab -->
      <div *ngIf="!isLoading && !errorMessage && activeTab === 'costume'" class="tab-content">
        <div class="section-header">
          <h3>Inventory & Pricing Insights</h3>
        </div>

        <div class="metrics-grid">
          <app-metric-card
            [value]="metrics.totalCostumes"
            label="Total Inventory"
            iconClass="bi bi-box-seam-fill"
            variant="primary">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.availableCount"
            label="In Stock (Available)"
            iconClass="bi bi-check-lg"
            variant="success">
          </app-metric-card>

          <app-metric-card
            [value]="metrics.rentedCount"
            label="Currently Rented"
            iconClass="bi bi-clock-history"
            variant="warning">
          </app-metric-card>
        </div>

        <div class="costume-insights-container">
          <!-- Status Distribution -->
          <div class="insight-panel-card">
            <div class="panel-header">
              <i class="bi bi-pie-chart"></i>
              <h4>Status Distribution</h4>
            </div>
            <div class="status-distribution-list">
              <div *ngFor="let item of (metrics.statusDistribution | keyvalue)" class="status-dist-item">
                <div class="sd-info">
                  <span class="dot" [style.background]="getStatusColor(item.key)"></span>
                  <span class="name">{{ item.key }}</span>
                </div>
                <span class="val">{{ item.value }}</span>
              </div>
              <div *ngIf="!metrics?.statusDistribution || (metrics.statusDistribution | keyvalue)?.length === 0" class="empty-dist">
                No status data available
              </div>
            </div>
          </div>

          <!-- Pieces Distribution -->
          <div class="insight-panel-card" *ngIf="metrics?.pieceDistribution">
            <div class="panel-header">
              <i class="bi bi-stack"></i>
              <h4>Pieces Distribution</h4>
            </div>
            <div class="status-distribution-list">
              <div *ngFor="let item of (metrics.pieceDistribution | keyvalue)" class="status-dist-item">
                <div class="sd-info">
                  <span class="dot primary"></span>
                  <span class="name">{{ item.key }} Pieces</span>
                </div>
                <span class="val">{{ item.value }} Costumes</span>
              </div>
              <div *ngIf="(metrics.pieceDistribution | keyvalue)?.length === 0" class="empty-dist">
                No piece distribution data available
              </div>
            </div>
          </div>

          <!-- Stock Overview -->
          <div class="insight-panel-card">
            <div class="panel-header">
              <i class="bi bi-archive"></i>
              <h4>Stock Status</h4>
            </div>
            <div class="status-distribution-list">
              <div class="status-dist-item">
                <div class="sd-info">
                  <span class="dot success"></span>
                  <span class="name">Active Stock</span>
                </div>
                <span class="val">{{ metrics.activeCount }}</span>
              </div>
              <div class="status-dist-item">
                <div class="sd-info">
                  <span class="dot danger"></span>
                  <span class="name">Deleted/Inactive</span>
                </div>
                <span class="val">{{ metrics.deletedCount }}</span>
              </div>
              <div class="stock-summary" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #f1f5f9;">
                 <p style="font-size: 0.8rem; color: #64748b; margin: 0;">Total Lifecycle Inventory</p>
                 <h3 style="margin: 0.25rem 0 0 0; font-size: 1.5rem; font-weight: 700;">{{ (metrics.activeCount || 0) + (metrics.deletedCount || 0) }}</h3>
              </div>
            </div>
          </div>
        </div>

        <div class="analytics-section">
          <div class="analytics-card full-width">
            <app-horizontal-bar-chart
              title="Category-wise Inventory Share"
              [chartData]="topCategoriesChartData">
            </app-horizontal-bar-chart>
          </div>
        </div>
      </div>

      <!-- By Size Tab -->
      <div *ngIf="!isLoading && !errorMessage && activeTab === 'by-size'" class="tab-content">
        <div class="section-header">
          <h3>Size Distribution</h3>
          <p>Costume availability across different sizes</p>
        </div>

        <div class="size-grid">
          <div *ngFor="let size of sizeDistribution" class="size-card">
            <div class="size-header">
              <span class="size-label">Size {{ size.size }}</span>
              <span class="size-percentage">{{ size.percentage.toFixed(1) }}%</span>
            </div>
            <div class="size-count">{{ size.count }} Costumes</div>
            <div class="size-progress">
              <div class="progress-bar-container">
                <div class="progress-bar-fill" [style.width.%]="size.percentage"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .report-summary-container {
      padding: 0.75rem 0.5rem;
      animation: fadeIn 0.3s ease;
      overflow-x: hidden;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      margin-bottom: 2rem;
    }

    .page-header h2 {
      margin: 0;
      font-size: 2rem;
      font-weight: 800;
      color: #2d3748;
      background: linear-gradient(135deg, #7A1F2A, #b91c1c);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .page-subtitle {
      margin: 0.5rem 0 0 0;
      color: #718096;
      font-size: 1rem;
    }

    /* Tab Navigation */
    .tab-navigation {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      background: #fff;
      padding: 0.5rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      flex-wrap: wrap;
    }

    .tab-btn {
      flex: 1;
      min-width: 140px;
      padding: 0.75rem 1.5rem;
      background: transparent;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      color: #718096;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .tab-btn i {
      font-size: 1.125rem;
    }

    .tab-btn:hover {
      background: #f8fafc;
      color: #7A1F2A;
    }

    .tab-btn.active {
      background: linear-gradient(135deg, #7A1F2A, #b91c1c);
      color: #fff;
      box-shadow: 0 4px 12px rgba(122, 31, 42, 0.3);
    }

    /* Loading & Error States */
    .loading-state, .error-state {
      text-align: center;
      padding: 4rem 2rem;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(122, 31, 42, 0.1);
      border-top-color: #7A1F2A;
      border-radius: 50%;
      margin: 0 auto 1rem;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-state i {
      font-size: 3rem;
      color: #dc3545;
      margin-bottom: 1rem;
    }

    .btn-retry {
      margin-top: 1rem;
      padding: 0.75rem 2rem;
      background: linear-gradient(135deg, #7A1F2A, #b91c1c);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.3s ease;
    }

    .btn-retry:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(122, 31, 42, 0.3);
    }

    /* Metrics Grid */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      width: 100%;
    }

    .costume-insights-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .empty-dist {
      padding: 1rem;
      text-align: center;
      color: #94a3b8;
      font-size: 0.875rem;
      background: #f8fafc;
      border-radius: 8px;
    }

    .sd-info .dot.primary { background: #7A1F2A; }

    .metrics-grid app-metric-card {
      min-width: 0; /* Allow cards to shrink below content size */
    }

    ::ng-deep .metric-card {
      padding: 0.75rem 0.5rem !important;
      gap: 0.6rem !important;
      border-radius: 8px !important;
      min-height: 90px !important;
      align-items: center !important;
    }

    ::ng-deep .metric-icon {
      width: 42px !important;
      height: 42px !important;
      font-size: 1.125rem !important;
      border-radius: 8px !important;
    }

    ::ng-deep .metric-content h3 {
      font-size: 1.5rem !important;
    }

    ::ng-deep .metric-content p {
      font-size: 0.75rem !important;
      margin-top: 0.15rem !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    /* Analytics Section */
    .analytics-section {
      margin-bottom: 2rem;
    }

    .analytics-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .analytics-card {
      min-height: 300px;
    }

    .analytics-card.full-width {
      grid-column: 1 / -1;
    }

    /* Section Header */
    .section-header {
      margin: 2rem 0 1.5rem 0;
    }

    .section-header h3 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: #2d3748;
    }

    .section-header p {
      margin: 0.5rem 0 0 0;
      color: #718096;
      font-size: 0.875rem;
    }

    /* Category Grid */
    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    /* Variant List */
    .variant-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .variant-card {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      border-left: 4px solid #7A1F2A;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .variant-card:hover {
      transform: translateX(5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .variant-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e9ecef;
    }

    .variant-header h4 {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 700;
      color: #2d3748;
    }

    .variant-category {
      display: inline-block;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: #fff;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .variant-badge {
      background: rgba(122, 31, 42, 0.1);
      color: #7A1F2A;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 700;
    }

    .variant-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .stat-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.75rem;
      background: #f8fafc;
      border-radius: 8px;
    }

    .stat-label {
      font-size: 0.75rem;
      color: #718096;
      font-weight: 600;
      text-transform: uppercase;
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

    .variant-progress {
      margin-top: 1rem;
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

    /* Size Grid */
    .size-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .size-card {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border-top: 4px solid #7A1F2A;
    }

    .size-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .size-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .size-label {
      font-size: 1.125rem;
      font-weight: 700;
      color: #2d3748;
    }

    .size-percentage {
      background: rgba(122, 31, 42, 0.1);
      color: #7A1F2A;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 700;
    }

    .size-count {
      font-size: 2rem;
      font-weight: 800;
      color: #7A1F2A;
      margin-bottom: 1rem;
    }

    .size-progress {
      margin-top: 1rem;
    }

    /* Variant Specific Styles */
    .section-header-flex {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin: 2rem 0 1.5rem 0;
      gap: 1.5rem;
    }

    .header-titles h3 { margin: 0; font-size: 1.5rem; font-weight: 700; color: #2d3748; }
    .header-titles p { margin: 0.5rem 0 0 0; color: #718096; font-size: 0.875rem; }

    .search-box {
      position: relative;
      width: 300px;
    }

    .search-box i {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #718096;
    }

    .search-box input {
      width: 100%;
      padding: 0.75rem 1rem 0.75rem 2.5rem;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      font-size: 0.9rem;
      transition: all 0.3s ease;
    }

    .search-box input:focus {
      outline: none;
      border-color: #7A1F2A;
      box-shadow: 0 0 0 3px rgba(122, 31, 42, 0.1);
    }

    .variant-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.5rem;
    }

    .variant-title-group h4 { margin: 0 0 0.25rem 0; color: #2d3748; }
    .variant-category-badge {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #718096;
      font-weight: 700;
    }

    .variant-count-badge {
      text-align: right;
      background: #f8fafc;
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
    }

    .variant-count-badge .count { display: block; font-size: 1.25rem; font-weight: 800; color: #7A1F2A; line-height: 1; }
    .variant-count-badge .label { font-size: 0.65rem; color: #718096; font-weight: 600; text-transform: uppercase; }

    .variant-stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin: 1.25rem 0;
    }

    .stat-mini-pill {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.5rem;
      border-radius: 8px;
      font-size: 0.75rem;
      font-weight: 600;
      gap: 0.25rem;
    }

    .stat-mini-pill i { font-size: 1rem; }
    .stat-mini-pill.success { background: #f0fdf4; color: #16a34a; }
    .stat-mini-pill.warning { background: #fffbeb; color: #d97706; }
    .stat-mini-pill.info { background: #f0f9ff; color: #0284c7; }

    /* Costume Specific Styles */
    .costume-insights-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .insight-panel-card {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .panel-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #f1f5f9;
    }

    .panel-header i { font-size: 1.25rem; color: #7A1F2A; }
    .panel-header h4 { margin: 0; font-size: 1.1rem; font-weight: 700; color: #2d3748; }

    .pricing-grid {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .price-insight-item {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .price-insight-item .label { font-size: 0.8rem; color: #64748b; font-weight: 500; }
    .price-insight-item .value { font-size: 1.25rem; font-weight: 700; color: #1e293b; }
    .price-insight-item .value.success { color: #16a34a; }
    .price-insight-item .tiny-bar { height: 4px; background: #f1f5f9; border-radius: 2px; }
    .price-insight-item .tiny-bar .fill { height: 100%; background: #7A1F2A; border-radius: 2px; }
    .price-insight-item .tiny-sub { margin: 0; font-size: 0.7rem; color: #94a3b8; }

    .status-distribution-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .status-dist-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .sd-info { display: flex; align-items: center; gap: 0.75rem; }
    .sd-info .dot { width: 10px; height: 10px; border-radius: 50%; }
    .sd-info .dot.success { background: #28a745; }
    .sd-info .dot.warning { background: #ffc107; }
    .sd-info .dot.danger { background: #dc3545; }
    .sd-info .name { font-size: 0.9rem; color: #475569; font-weight: 500; }
    .status-dist-item .val { font-size: 0.9rem; font-weight: 600; color: #1e293b; }

    .empty-state {
      text-align: center;
      padding: 3rem;
      background: #f8fafc;
      border-radius: 12px;
      color: #94a3b8;
    }

    .empty-state i { font-size: 3rem; margin-bottom: 1rem; display: block; }

    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: 1fr;
      }

      .analytics-row {
        grid-template-columns: 1fr;
      }

      .category-grid {
        grid-template-columns: 1fr;
      }

      .tab-btn {
        min-width: 100px;
        font-size: 0.875rem;
      }
    }
  `]
})
export class ReportSummaryComponent implements OnInit {
  activeTab: SummaryTab = 'dashboard';
  isLoading = false;
  errorMessage = '';

  // Data
  metrics: ReportSummaryMetrics = {
    totalCostumes: 0,
    availableCount: 0,
    rentedCount: 0,
    availablePercentage: 0,
    rentedPercentage: 0,
    totalCategories: 0,
    totalVariants: 0,
    activeCount: 0,
    deletedCount: 0,
    statusDistribution: {},
    pieceDistribution: {}
  };

  categorySummaries: CategorySummary[] = [];
  topCategoriesChartData: BarChartData[] = [];
  sizeDistribution: SizeDistributionDto[] = [];
  sizeDistributionChartData: BarChartData[] = [];
  variantSummaries: VariantSummaryDto[] = [];
  filteredVariantSummaries: VariantSummaryDto[] = [];
  topVariantsChartData: BarChartData[] = [];
  variantSearchTerm: string = '';

  avgCostPrice: number = 0;
  avgRentalPrice: number = 0;

  constructor(private reportService: ReportService) { }

  ngOnInit(): void {
    this.loadData();
  }

  switchTab(tab: SummaryTab): void {
    this.activeTab = tab;

    // Load specific data based on tab if needed
    if (tab === 'variant' && this.variantSummaries.length === 0) {
      this.loadVariantSummaries();
    }
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Load all dashboard data in parallel
    Promise.all([
      this.reportService.getSummaryMetrics().toPromise(),
      this.reportService.getCategorySummaries().toPromise(),
      this.reportService.getTopCategories(5).toPromise(),
      this.reportService.getSizeDistribution().toPromise()
    ])
      .then(([metrics, categories, topCategories, sizeDistribution]) => {
        this.metrics = metrics!;
        console.log('Loaded Metrics:', this.metrics);
        this.categorySummaries = categories!;
        this.sizeDistribution = sizeDistribution!;
        this.avgCostPrice = metrics?.avgCostPrice || 0;
        this.avgRentalPrice = metrics?.avgRentalPrice || 0;

        // Transform top categories for chart
        this.topCategoriesChartData = topCategories!.map(cat => ({
          label: cat.categoryName,
          value: cat.costumeCount
        }));

        // Transform size distribution for chart
        this.sizeDistributionChartData = sizeDistribution!.map(size => ({
          label: `Size ${size.size}`,
          value: size.count
        }));

        this.isLoading = false;
      })
      .catch(error => {
        this.errorMessage = 'Failed to load summary data: ' + error.message;
        this.isLoading = false;
      });
  }

  loadVariantSummaries(): void {
    this.reportService.getVariantSummaries().subscribe({
      next: (data) => {
        this.variantSummaries = data;

        // Prepare Top Variants Chart data (top 5 by utilization)
        this.topVariantsChartData = [...data]
          .sort((a, b) => b.utilizationPercentage - a.utilizationPercentage)
          .slice(0, 5)
          .map(v => ({
            label: v.variantDescription,
            value: v.utilizationPercentage,
            color: '#7A1F2A'
          }));

        this.filterVariants();
      },
      error: (error) => {
        console.error('Error loading variant summaries:', error);
      }
    });
  }

  filterVariants(): void {
    if (!this.variantSearchTerm) {
      this.filteredVariantSummaries = [...this.variantSummaries];
      return;
    }
    const term = this.variantSearchTerm.toLowerCase();
    this.filteredVariantSummaries = this.variantSummaries.filter(v =>
      v.variantDescription.toLowerCase().includes(term) ||
      v.categoryName.toLowerCase().includes(term)
    );
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'AVAILABLE': '#28a745',
      'RENTED': '#ffc107',
      'DAMAGED': '#dc3545',
      'UNDER_REPAIR': '#17a2b8',
      'LOST': '#6c757d',
      'SOLD': '#6610f2',
      'RETIRED': '#343a40'
    };
    return colors[status] || '#CBD5E0';
  }
}
