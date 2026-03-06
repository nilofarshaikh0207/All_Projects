import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminAddFormsComponent } from './admin-add-forms.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';

describe('AdminAddFormsComponent', () => {
    let component: AdminAddFormsComponent;
    let fixture: ComponentFixture<AdminAddFormsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                AdminAddFormsComponent,
                HttpClientTestingModule,
                RouterTestingModule,
                FormsModule
            ]
        })
            .compileComponents();

        fixture = TestBed.createComponent(AdminAddFormsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with empty category', () => {
        expect(component.category.categoryName).toBe('');
    });

    it('should load categories on init', () => {
        spyOn(component, 'loadCategories');
        component.ngOnInit();
        expect(component.loadCategories).toHaveBeenCalled();
    });

    it('should reset category form', () => {
        component.category.categoryName = 'Test';
        component.resetCategoryForm();
        expect(component.category.categoryName).toBe('');
    });

    it('should reset variant form', () => {
        component.variant.costumeVariant.style = 'Test Style';
        component.resetVariantForm();
        expect(component.variant.costumeVariant.style).toBe('');
    });

    it('should generate variant description correctly', () => {
        component.selectedCategoryShortCode = 'BH';
        component.variant.costumeVariant.noOfPieces = 6;
        component.variant.costumeVariant.primaryColor = 'Yellow';
        component.variant.costumeVariant.secondaryColor = 'Red';
        component.variant.costumeVariant.tertiaryColor = 'Pink';
        component.variant.costumeVariant.style = 'Saree';

        component.generateVariantDescription();

        expect(component.variant.costumeVariant.variantDescription).toBe('BH_6_Yellow_Red_Pink_Saree');
    });
});
