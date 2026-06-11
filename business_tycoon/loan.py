from .exceptions import InvalidLoanAmountError
from .decorators import log_loan_approval

class Loan:
    def __init__(self, loan_id: str, amount: float = 0.0, interest_rate: float = 0.12, due_days: int = 30):
        self.loan_id = loan_id
        self.__amount = float(amount) # Encapsulated
        self.interest_rate = float(interest_rate)
        self.due_days = int(due_days)

    @property
    def amount(self) -> float:
        return self.__amount

    @amount.setter
    def amount(self, value: float):
        self.__amount = float(max(0.0, value))

    @log_loan_approval
    def apply_loan(self, request_amount: float, cap_limit: float) -> bool:
        """Applies for commercial business loans using standard corporate scoring checks."""
        if request_amount <= 0:
            raise InvalidLoanAmountError(request_amount, cap_limit, "Loan requests must support positive amounts.")
        if request_amount > cap_limit:
            raise InvalidLoanAmountError(request_amount, cap_limit, "Request exceeds maximum loan caps based on company evaluation tier.")
        
        self.__amount = float(request_amount)
        return True

    def add_interest_round(self):
        """Adds interest over time (run daily/roundly)."""
        if self.__amount > 0:
            # Add simple round compound interest
            interest = self.__amount * (self.interest_rate / 30.0) # daily pro-rata of monthly interest rate
            self.__amount += interest

    def repay_loan(self, payment_amount: float) -> float:
        """Repays loan. Returns actual amount deducted (cannot exceed debt)."""
        if payment_amount <= 0:
            return 0.0
        
        actual_payment = min(payment_amount, self.__amount)
        self.__amount -= actual_payment
        return actual_payment

    def __str__(self) -> str:
        return f"Loan ID: {self.loan_id} | Balance Due: ₹{self.__amount:,.2f} | Rate: {self.interest_rate * 100:.1f}% | Due in: {self.due_days} cycle(s)"

    def __repr__(self) -> str:
        return f"Loan(id={self.loan_id}, debt={self.__amount})"
