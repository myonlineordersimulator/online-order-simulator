"""Online Order Simulator - simple command-line Python version."""

PRODUCTS = {
    "1": ("Everyday Mug", 249.00),
    "2": ("Market Tote", 395.00),
    "3": ("Daily Notebook", 185.00),
    "4": ("Travel Bottle", 520.00),
    "5": ("Studio Headphones", 1490.00),
    "6": ("Desk Plant", 320.00),
}


def show_products():
    print("\nDEMO SHOP")
    for key, (name, price) in PRODUCTS.items():
        print(f"{key}. {name} — PHP {price:,.2f}")


def main():
    cart = {}
    while True:
        show_products()
        print("\nEnter a product number to add it, V to view cart, C to checkout, or Q to quit.")
        choice = input("Choice: ").strip().upper()
        if choice in PRODUCTS:
            cart[choice] = cart.get(choice, 0) + 1
            print(f"Added {PRODUCTS[choice][0]} to cart.")
        elif choice == "V":
            total = 0
            print("\nYOUR CART")
            if not cart:
                print("Your cart is empty.")
            for key, quantity in cart.items():
                name, price = PRODUCTS[key]
                subtotal = price * quantity
                total += subtotal
                print(f"{name} x {quantity} — PHP {subtotal:,.2f}")
            print(f"Order total: PHP {total:,.2f}")
        elif choice == "C":
            if not cart:
                print("Add an item before checkout.")
                continue
            total = sum(PRODUCTS[key][1] * quantity for key, quantity in cart.items())
            print(f"Demo order placed. Total: PHP {total:,.2f}. No payment is collected.")
            for status in ("Preparing", "Ready for delivery", "Delivered"):
                input(f"Press Enter to move order status to {status}...")
                print(f"Order status: {status}")
            cart.clear()
        elif choice == "Q":
            print("Goodbye!")
            break
        else:
            print("Please choose a product number, V, C, or Q.")


if __name__ == "__main__":
    main()
