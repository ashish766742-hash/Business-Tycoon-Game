class Company:
    # Class-level variable for statistical tracking
    total_companies_created = 0

    def __init__(self, company_id: str, company_name: str, initial_capital: float):
        self.company_id = company_id
        self.company_name = company_name
        self.__capital = initial_capital # Encapsulated capital
        self.branches = ["Main Headquarters"] # Starts with one branch
        Company.total_companies_created += 1

    @property
    def capital(self) -> float:
        return self.__capital

    @capital.setter
    def capital(self, value: float):
        self.__capital = float(max(0.0, value))

    def expand_business(self, new_branch_name: str, expansion_cost: float) -> bool:
        """Opens a new office or retail location and deducts expansion support costs."""
        if self.__capital >= expansion_cost:
            self.__capital -= expansion_cost
            self.branches.append(new_branch_name)
            return True
        return False

    def calculate_company_value(self, inventory_valuation: float, investments_value: float) -> float:
        """Company valuation equals its liquid cash plus physical assets and investments."""
        # Each branch adds an intrinsic brand asset valuation of ₹20,000
        branch_valuation = (len(self.branches) - 1) * 20000.0
        return self.__capital + inventory_valuation + investments_value + branch_valuation

    @classmethod
    def get_global_stats(cls) -> str:
        """Class method for game-wide statistics."""
        return f"Total corporate entities registered dynamically: {cls.total_companies_created}"

    def __str__(self) -> str:
        return f"Company '{self.company_name}' [Branches: {len(self.branches)}, Cash Flow: ₹{self.__capital:,.2f}]"

    def __repr__(self) -> str:
        return f"Company(id={self.company_id}, name={self.company_name}, capital={self.__capital})"
