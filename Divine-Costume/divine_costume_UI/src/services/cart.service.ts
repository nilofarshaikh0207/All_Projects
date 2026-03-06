import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

export interface CartItem {
    id: number;
    productId: number;
    name: string;
    description: string;
    color: string;
    size: string;
    image: string;
    rentPerDay: number;
    deposit: number;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartItems = new BehaviorSubject<CartItem[]>([]);
    cartItems$ = this.cartItems.asObservable();

    constructor(private authService: AuthService) {
        // Load cart from localStorage if available
        this.loadCart();

        // Subscribe to auth state changes to reload cart when user logs in/out
        this.authService.authState$.subscribe(() => {
            this.loadCart();
        });
    }

    /**
     * Load cart for the currently logged-in user from localStorage
     */
    loadCart(): void {
        const customerId = this.authService.getCustomerId();
        const storageKey = customerId ? `cart_user_${customerId}` : 'cart_guest';

        const savedCart = localStorage.getItem(storageKey);
        if (savedCart) {
            this.cartItems.next(JSON.parse(savedCart));
        } else {
            this.cartItems.next([]);
        }
    }

    addToCart(item: Omit<CartItem, 'id' | 'quantity'>, quantity: number = 1) {
        const currentItems = this.cartItems.value;
        const existingItemIndex = currentItems.findIndex(
            i => i.productId === item.productId && i.color === item.color && i.size === item.size
        );

        if (existingItemIndex > -1) {
            // Item already exists, increment quantity
            currentItems[existingItemIndex].quantity += quantity;
            this.cartItems.next([...currentItems]);
        } else {
            // Add new item with specified quantity
            const newItem: CartItem = { ...item, id: Date.now(), quantity };
            this.cartItems.next([...currentItems, newItem]);
        }

        this.saveCart();
    }

    updateQuantity(itemId: number, quantity: number, maxStock?: number): boolean {
        const currentItems = this.cartItems.value;
        const itemIndex = currentItems.findIndex(i => i.id === itemId);

        if (itemIndex > -1) {
            if (quantity <= 0) {
                this.removeItem(itemId);
                return true;
            } else {
                // Check stock limit if provided
                if (maxStock !== undefined && quantity > maxStock) {
                    return false; // Cannot exceed available stock
                }

                currentItems[itemIndex].quantity = quantity;
                this.cartItems.next([...currentItems]);
                this.saveCart();
                return true;
            }
        }
        return false;
    }

    removeItem(itemId: number) {
        const currentItems = this.cartItems.value.filter(i => i.id !== itemId);
        this.cartItems.next(currentItems);
        this.saveCart();
    }

    clearCart() {
        this.cartItems.next([]);
        this.saveCart();
    }

    getCartCount(): number {
        return this.cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
    }

    getQuantityInCart(productId: number, color: string, size: string): number {
        const item = this.cartItems.value.find(
            i => i.productId === productId && i.color === color && i.size === size
        );
        return item ? item.quantity : 0;
    }

    getTotalRent(): number {
        return this.cartItems.value.reduce((sum, item) => sum + (item.rentPerDay * item.quantity), 0);
    }

    getTotalDeposit(): number {
        return this.cartItems.value.reduce((sum, item) => sum + (item.deposit * item.quantity), 0);
    }

    getGrandTotal(): number {
        return this.getTotalRent() + this.getTotalDeposit();
    }

    private saveCart() {
        const customerId = this.authService.getCustomerId();
        const storageKey = customerId ? `cart_user_${customerId}` : 'cart_guest';
        localStorage.setItem(storageKey, JSON.stringify(this.cartItems.value));
    }
}
