from typing import Dict
from .product import Product
from .exceptions import InvalidProductIdError, ProductOutOfStockError
from .decorators import log_purchase, log_sale

class Inventory:
    def __init__(self, inventory_id: str):
        self.inventory_id = inventory_id
        # Collection containing product_id mapping to Product objects
        self.products: Dict[str, Product] = {}

    @log_purchase
    def add_stock(self, product_id: str, quantity: int) -> bool:
        """Adds stock to a registered product."""
        if product_id in self.products:
            self.products[product_id].add_product(quantity)
            return True
        raise InvalidProductIdError(product_id, "Cannot insert stock into non-existent product ID")

    @log_sale
    def remove_stock(self, product_id: str, quantity: int) -> bool:
        """Reduces stock upon sales. Raises Exception if out-of-stock or invalid ID."""
        if product_id not in self.products:
            raise InvalidProductIdError(product_id, "Cannot sell non-existent product ID")
        
        prod = self.products[product_id]
        if prod.quantity < quantity:
            raise ProductOutOfStockError(prod.product_name, f"Not enough units on hand (Available: {prod.quantity}, Requested: {quantity})")
        
        prod.quantity -= quantity
        return True

    def check_inventory(self) -> str:
        """Returns visual status of inventory, unique categories, and current valuations."""
        if not self.products:
            return "Inventory holds no registered product SKU items."
        
        res = "=== CURRENT INVENTORY AUDIT ===\n"
        for pid, prod in self.products.items():
            status = "OK" if prod.quantity > 5 else "LOW STOCK" if prod.quantity > 0 else "OUT OF STOCK"
            color_esc = "\x1b[32m" if status == "OK" else "\x1b[33m" if status == "LOW STOCK" else "\x1b[31m"
            res += f"- ID {pid}: \x1b[1m{prod.product_name:<18}\x1b[0m | Stock: {prod.quantity:>3} | price: ₹{prod.selling_price:>7,.2f} | Status: {color_esc}{status:<12}\x1b[0m\n"
        return res

    def get_valuation(self) -> float:
        """Valuation is based on cost price of current holding stock."""
        return sum(p.quantity * p.cost_price for p in self.products.values())

    def get_categories(self) -> set:
        """Demonstrates using a Python Set for unique product categories."""
        return {p.category for p in self.products.values() if p.category}

    def __len__(self) -> int:
        """Magic method: reports total product SKUs on registration."""
        return len(self.products)

    def __str__(self) -> str:
        return f"Inventory(ID: {self.inventory_id}, Distinct SKU: {len(self.products)}, Total item valuation: ₹{self.get_valuation():,.2f})"
