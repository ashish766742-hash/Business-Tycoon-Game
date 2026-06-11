class Product:
    def __init__(self, product_id: str, product_name: str, category: str, cost_price: float, selling_price: float, quantity: int = 0):
        self.product_id = product_id
        self.product_name = product_name
        self.category = category  # helpful to satisfy the Set of unique categories
        self.cost_price = float(cost_price)
        self.selling_price = float(selling_price)
        self.quantity = int(quantity)

    def add_product(self, extra_quantity: int):
        """Adds quantity to standard product."""
        if extra_quantity > 0:
            self.quantity += extra_quantity

    def update_stock(self, new_qty: int):
        """Sets absolute stock value."""
        self.quantity = max(0, new_qty)

    def calculate_profit(self) -> float:
        """Profit margin per unit."""
        return self.selling_price - self.cost_price

    @staticmethod
    def calculate_custom_profit(cost: float, sell: float) -> float:
        """Static method for profit calculation utilities."""
        return sell - cost

    def __str__(self) -> str:
        return f"{self.product_name} [ID: {self.product_id}] Stock: {self.quantity} unit(s) (Cost: ₹{self.cost_price:,.2f}, Sell: ₹{self.selling_price:,.2f})"

    def __repr__(self) -> str:
        return f"Product(id={self.product_id}, name={self.product_name}, stock={self.quantity})"

    def __len__(self) -> int:
        """Magic method: reports quantity when calling len(product)."""
        return self.quantity
