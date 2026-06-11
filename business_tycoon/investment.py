import random

class Investment:
    def __init__(self, investment_id: str, amount: float = 0.0, return_percentage: float = 0.0, risk_level: str = "Low"):
        self.investment_id = investment_id
        self.__amount = float(amount) # Encapsulated
        self.return_percentage = float(return_percentage)
        self.risk_level = risk_level # Low, Medium, High

    @property
    def amount(self) -> float:
        return self.__amount

    @amount.setter
    def amount(self, value: float):
        self.__amount = float(max(0.0, value))

    def invest(self, capital: float, risk_level: str) -> float:
        """Initializes a specific level of investment with return estimates and risk structures."""
        self.__amount = float(capital)
        self.risk_level = risk_level

        # High risk has high potential return but volatility, LOW handles safe consistent dividends
        if risk_level.lower() == "low":
            self.return_percentage = random.uniform(0.04, 0.08) # 4% - 8%
        elif risk_level.lower() == "medium":
            self.return_percentage = random.uniform(0.09, 0.16) # 9% - 16%
        else: # High
            self.return_percentage = random.uniform(0.18, 0.40) # 18% - 40%
        
        return self.return_percentage

    def conduct_risk_analysis(self) -> str:
        """Performs analytical calculation for risk profile returns."""
        if self.risk_level.lower() == "low":
            return "Analyzed Risk: Low | Loss Risk: <1% | Safe bond equivalents, steady returns."
        elif self.risk_level.lower() == "medium":
            return "Analyzed Risk: Medium | Loss Risk: ~10% | Balanced indices. Growth with fair volatility."
        else:
            return "Analyzed Risk: High | Loss Risk: ~35% | Venture seed/Crypto level. Extreme profit or full loss potential."

    def calculate_return(self) -> float:
        """Applies dividend payouts/losses based on expected percentages and random market flags."""
        if self.__amount <= 0:
            return 0.0

        # Market volatility modifier
        if self.risk_level.lower() == "low":
            market_volatility = random.uniform(-0.01, 0.02)
        elif self.risk_level.lower() == "medium":
            market_volatility = random.uniform(-0.05, 0.10)
        else: # High
            market_volatility = random.uniform(-0.25, 0.45) # high variance!

        real_roi = self.return_percentage + market_volatility
        yield_gain = self.__amount * real_roi
        # Re-invest yield and update amount
        self.__amount += yield_gain
        return yield_gain

    def __str__(self) -> str:
        return f"Investment {self.investment_id} ({self.risk_level} Risk) | Principal: ₹{self.__amount:,.2f} | Expected Return: {self.return_percentage * 100:.1f}%"

    def __repr__(self) -> str:
        return f"Investment(id={self.investment_id}, principal={self.__amount}, risk={self.risk_level})"
