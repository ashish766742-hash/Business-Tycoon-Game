class TycoonException(Exception):
    """Base exception class for the Business Tycoon Game."""
    pass

class InvalidProductIdError(TycoonException):
    """Raised when a specified product ID does not exist."""
    def __init__(self, product_id, message="Product ID not found"):
        self.product_id = product_id
        self.message = f"{message}: {product_id}"
        super().__init__(self.message)

class InsufficientFundsError(TycoonException):
    """Raised when the player doesn't have enough capital for an operation."""
    def __init__(self, required, available, message="Insufficient funds"):
        self.required = required
        self.available = available
        self.message = f"{message} (Required: ₹{required:,.2f}, Available: ₹{available:,.2f})"
        super().__init__(self.message)

class InvalidLoanAmountError(TycoonException):
    """Raised when a requested loan is invalid (negative or exceeds limits)."""
    def __init__(self, amount, limit, message="Invalid loan amount requested"):
        self.amount = amount
        self.limit = limit
        self.message = f"{message}: requested ₹{amount:,.2f}, maximum limit ₹{limit:,.2f}"
        super().__init__(self.message)

class ProductOutOfStockError(TycoonException):
    """Raised when trying to sell a product that is out of stock."""
    def __init__(self, product_name, message="Product is out of stock"):
        self.product_name = product_name
        self.message = f"{message}: {product_name}"
        super().__init__(self.message)

class InvalidEmployeeIdError(TycoonException):
    """Raised when a specified employee ID does not exist."""
    def __init__(self, employee_id, message="Employee ID not found"):
        self.employee_id = employee_id
        self.message = f"{message}: {employee_id}"
        super().__init__(self.message)
