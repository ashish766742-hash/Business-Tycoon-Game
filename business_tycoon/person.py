from abc import ABC, abstractmethod

class Person(ABC):
    def __init__(self, person_id: str, name: str, contact: str):
        self.person_id = person_id
        self.name = name
        self.contact = contact

    @abstractmethod
    def display_details(self) -> str:
        """Abstract method to display person details."""
        pass

    @abstractmethod
    def update_details(self, **kwargs) -> None:
        """Abstract method to update person details."""
        pass


class Player(Person):
    def __init__(self, person_id: str, name: str, contact: str, company_name: str = "TBD"):
        super().__init__(person_id, name, contact)
        self.player_id = person_id
        self.company_name = company_name
        # Encapsulated variable with double underscore as requested
        self.__total_money = 50000.0  # Starts with ₹50,000 for Level 1
        self.experience_level = 1     # Game Progression: Levels 1-4

    # Encapsulation / Getters & Setters
    @property
    def total_money(self) -> float:
        return self.__total_money

    @total_money.setter
    def total_money(self, value: float):
        self.__total_money = float(max(0.0, value))

    def start_business(self, company_name: str):
        self.company_name = company_name
        self.experience_level = 1

    def check_net_worth(self, asset_valuation: float = 0.0) -> float:
        """Net worth is Cash + Asset valuation."""
        return self.__total_money + asset_valuation

    def view_profile(self) -> str:
        return (
            f"=== PLAYER PROFILE ===\n"
            f"ID: {self.player_id}\n"
            f"Name: {self.name}\n"
            f"Contact: {self.contact}\n"
            f"Company Name: {self.company_name}\n"
            f"Experience level: Level {self.experience_level}\n"
            f"Cash Capital: ₹{self.__total_money:,.2f}"
        )

    # Polymorphism: implement display_details
    def display_details(self) -> str:
        return f"[Player] {self.name} | Company: {self.company_name} | Balance: ₹{self.__total_money:,.2f}"

    def update_details(self, **kwargs) -> None:
        if "name" in kwargs:
            self.name = kwargs["name"]
        if "contact" in kwargs:
            self.contact = kwargs["contact"]
        if "company_name" in kwargs:
            self.company_name = kwargs["company_name"]


class Employee(Person):
    def __init__(self, person_id: str, name: str, contact: str, employee_id: str, designation: str, salary: float):
        super().__init__(person_id, name, contact)
        self.employee_id = employee_id
        self.designation = designation
        self.salary = salary
        self.performance_score = 70.0 # Standard performance score (0-100)

    def calculate_bonus(self) -> float:
        """Bonus matches performance ratio: score above 80 gets higher scale."""
        if self.performance_score >= 90:
            return self.salary * 0.25 # 25% bonus
        elif self.performance_score >= 80:
            return self.salary * 0.15 # 15% bonus
        elif self.performance_score >= 70:
            return self.salary * 0.08 # 8% bonus
        return 0.0

    def update_performance(self, score_delta: float):
        self.performance_score = min(100.0, max(0.0, self.performance_score + score_delta))

    # Polymorphism: implement display_details
    def display_details(self) -> str:
        return f"[Employee {self.employee_id}] {self.name} | {self.designation} | Salary: ₹{self.salary:,.2f}/day | Performance: {self.performance_score}/100"

    def update_details(self, **kwargs) -> None:
        if "name" in kwargs:
            self.name = kwargs["name"]
        if "contact" in kwargs:
            self.contact = kwargs["contact"]
        if "salary" in kwargs:
            self.salary = float(kwargs["salary"])
        if "designation" in kwargs:
            self.designation = kwargs["designation"]

    def __str__(self) -> str:
        return f"{self.name} ({self.designation}, Salary: ₹{self.salary:,.2f})"

    def __repr__(self) -> str:
        return f"Employee(id={self.employee_id}, name={self.name}, designation={self.designation})"
