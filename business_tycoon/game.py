import os
import json
import random
from typing import List, Dict, Tuple, Set
from .person import Player, Employee
from .company import Company
from .product import Product
from .inventory import Inventory
from .loan import Loan
from .investment import Investment
from .marketing import MarketingCampaign
from .report import Report
from .exceptions import (
    InvalidProductIdError,
    InsufficientFundsError,
    InvalidLoanAmountError,
    ProductOutOfStockError,
    InvalidEmployeeIdError
)

class BusinessTycoonGame:
    # Tuple representing fixed tax rates and immutable corporate rules as required
    TAX_RATES: Tuple[float, float, float, float] = (0.05, 0.10, 0.15, 0.20)  # Levels 1, 2, 3, 4 taxes
    BUSINESS_RULES: Tuple[str, ...] = (
        "Level 1: Keep inventory rolling to grow capital.",
        "Level 2: Marketing increases product price conversion scales.",
        "Level 3: Take strategic corporate loans to capture new branches.",
        "Level 4: Expand aggressive campaigns to trigger maximum profits."
    )

    def __init__(self):
        self.player: Player = None
        self.company: Company = None
        self.inventory: Inventory = None
        
        # Collections as required
        self.players: List[Player] = []
        self.companies: List[Company] = []
        self.employees: List[Employee] = []
        self.loans: List[Loan] = []
        self.investments: List[Investment] = []
        self.campaigns: List[MarketingCampaign] = []
        
        # Gameplay variables
        self.day = 1
        session_id = os.environ.get("SESSION_ID", "")
        if session_id:
            self.data_dir = os.path.join("./data", session_id)
            self.reports_dir = os.path.join("./reports", session_id)
        else:
            self.data_dir = "./data"
            self.reports_dir = "./reports"

        # Static utility configuration
        if not os.path.exists(self.data_dir):
            os.makedirs(self.data_dir, exist_ok=True)
        if not os.path.exists(self.reports_dir):
            os.makedirs(self.reports_dir, exist_ok=True)

    def select_tax_rate(self) -> float:
        """Helper to fetch from our immutable rules tuple based on player experience level."""
        level = 1
        if self.player:
            level = self.player.experience_level
        index = min(level - 1, len(self.TAX_RATES) - 1)
        return self.TAX_RATES[index]

    def start_game(self, name: str, contact: str, company_name: str, initial_capital: float = 50000.0):
        """Initializes a new level 1 profile with default pre-seeded entries."""
        self.player = Player(person_id="P1", name=name, contact=contact, company_name=company_name)
        self.player.total_money = initial_capital
        
        self.company = Company(company_id="C1", company_name=company_name, initial_capital=initial_capital)
        self.inventory = Inventory(inventory_id="INV1")
        self.employees = []
        self.loans = []
        self.investments = []
        self.campaigns = []
        self.day = 1

        # Seed competitor companies & players as requested by Business Tycoon specifications
        self.players = [
            Player(person_id="P_RIV1", name="Raghav Goel", contact="raghav@apex.co", company_name="Apex Corp"),
            Player(person_id="P_RIV2", name="Aditi Sen", contact="aditi@novalog.co", company_name="Nova Logistics"),
            Player(person_id="P_RIV3", name="Kabir Malhotra", contact="kabir@quantum.co", company_name="Quantum Freight")
        ]
        self.companies = [
            Company(company_id="C_RIV1", company_name="Apex Corp", initial_capital=120000.0),
            Company(company_id="C_RIV2", company_name="Nova Logistics", initial_capital=240000.0),
            Company(company_id="C_RIV3", company_name="Quantum Freight", initial_capital=450000.0)
        ]
        # Set competitor branches and capitals to create different net worth scales
        self.companies[0].branches = ["Main Headquarters", "Mumbai Branch"]
        self.companies[1].branches = ["Main Headquarters", "Chennai Hub", "Kolkata Outlet"]
        self.companies[2].branches = ["Main Headquarters", "New Delhi Giga-store", "Bengaluru Depot", "Hyderabad Office"]

        # Preseed items to make play responsive immediately
        # Products
        p1 = Product("PR1", "Eco Notebook", "Stationery", 120.0, 220.0, 20)
        p2 = Product("PR2", "Cotton Tote Bag", "Apparel", 200.0, 380.0, 15)
        p3 = Product("PR3", "Bamboo Cutlery", "Kitchenware", 100.0, 180.0, 30)
        self.inventory.products[p1.product_id] = p1
        self.inventory.products[p2.product_id] = p2
        self.inventory.products[p3.product_id] = p3

        # Seed initial employees available in the market
        e1 = Employee("E1", "Aarav Sharma", "+919876543210", "EMP1", "Junior Sales clerk", 400.0)
        e2 = Employee("E2", "Nisha Patel", "+919876543211", "EMP2", "Product Supervisor", 600.0)
        self.employees.append(e1)
        self.employees.append(e2)

    # RECURSIVE SEARCH METHODS
    def search_products_recursive(self, products_list: list, query_name: str, index: int = 0) -> Product:
        """Recursive function: Searches products by name prefix/substring recursively."""
        if index >= len(products_list):
            return None
        prod = products_list[index]
        if query_name.lower() in prod.product_name.lower():
            return prod
        return self.search_products_recursive(products_list, query_name, index + 1)

    def search_employees_recursive(self, employees_list: list, query_name: str, index: int = 0) -> Employee:
        """Recursive function: Searches active corporate roles recursively."""
        if index >= len(employees_list):
            return None
        emp = employees_list[index]
        if query_name.lower() in emp.name.lower():
            return emp
        return self.search_employees_recursive(employees_list, query_name, index + 1)

    # LAMBA-SORTED SEARCH AND DISCOVERY LISTS
    def list_products_by_profitability(self) -> List[Product]:
        """Lambda function: Sorts products dynamically from highest profit-per-item down."""
        prod_list = list(self.inventory.products.values())
        return sorted(prod_list, key=lambda p: p.calculate_profit(), reverse=True)

    def list_employees_by_performance(self) -> List[Employee]:
        """Lambda function: Sorts active hires based on system performance metric score."""
        return sorted(self.employees, key=lambda e: e.performance_score, reverse=True)

    def list_companies_by_net_worth(self) -> list:
        """Lambda function: Sorts companies (including competitors) dynamically by net worth/valuation."""
        all_comps = []
        if self.company:
            p_val = self.get_company_net_worth()
            all_comps.append({
                "company_id": self.company.company_id,
                "company_name": self.company.company_name,
                "owner_name": self.player.name,
                "net_worth": p_val,
                "type": "Player",
                "branches_count": len(self.company.branches)
            })
        for c, p in zip(self.companies, self.players):
            # Competitors valuation is their capital + extra premium for branch footprint
            c_val = c.capital + (len(c.branches) - 1) * 20000.0
            all_comps.append({
                "company_id": c.company_id,
                "company_name": c.company_name,
                "owner_name": p.name,
                "net_worth": c_val,
                "type": "Rival",
                "branches_count": len(c.branches)
            })
        # Sort using Lambda function by net worth decreasingly
        return sorted(all_comps, key=lambda comp: comp["net_worth"], reverse=True)

    def view_profitable_products_comprehension(self, threshold_profit: float = 100.0) -> List[Product]:
        """List comprehension: Filters items yielding margins strictly above limit."""
        prod_list = list(self.inventory.products.values())
        return [p for p in prod_list if p.calculate_profit() >= threshold_profit]

    # GAMEPLAY MANAGEMENT ACTIONS
    def next_day(self):
        """Simulates enterprise business cycle. Increments day, checks loan interest, pays taxes, settles wages."""
        self.day += 1
        
        # Step 1: Employee salaries deduction
        total_wages = sum(e.salary for e in self.employees)
        if self.company.capital < total_wages:
            # Player transfers liquid funds if company account is dry
            shortfall = total_wages - self.company.capital
            if self.player.total_money >= shortfall:
                self.player.total_money -= shortfall
                self.company.capital += shortfall
                print(f"\x1b[33m[ALERT] Company had dry capital. Transferred ₹{shortfall:,.2f} from Personal cash.\x1b[0m")
            else:
                # Penalty: employee morale drops significantly
                for e in self.employees:
                    e.update_performance(-15.0)
                print(f"\x1b[31m[CRITICAL] COULD NOT PAY DAILY WAGES! Employee performance drops.\x1b[0m")
        
        # Deduct finalized salary costs from company vault
        actual_deducted = min(total_wages, self.company.capital)
        self.company.capital -= actual_deducted

        # Step 2: Calculate daily passive market sales
        marketing_boost = 1.0
        for camp in self.campaigns:
            marketing_boost += (camp.calculate_impact() - 1.0) * 0.25 # Diminished but useful compound impact
        
        total_sales_revenue = 0.0
        total_sales_cost_basis = 0.0
        sold_count = 0

        # High tier branches trigger multiple sales multipliers
        store_multiplier = len(self.company.branches)
        
        for pid, prod in self.inventory.products.items():
            if prod.quantity > 0:
                # Random units sold depending on demand, branches, and marketing campaigns
                base_demand = random.randint(1, min(prod.quantity, 4))
                conversion = int(base_demand * marketing_boost * (1.0 + (self.player.experience_level - 1) * 0.2))
                actual_sold = min(prod.quantity, conversion)
                
                if actual_sold > 0:
                    sold_count += actual_sold
                    prod.quantity -= actual_sold
                    total_sales_revenue += actual_sold * prod.selling_price * store_multiplier
                    total_sales_cost_basis += actual_sold * prod.cost_price

        # Update corporate balances
        gross_profit = total_sales_revenue - total_sales_cost_basis
        tax_multiplier = self.select_tax_rate()
        due_tax = max(0.0, gross_profit * tax_multiplier)
        net_retained = total_sales_revenue - due_tax

        self.company.capital += net_retained
        # Sync personal capital balance
        self.player.total_money = self.company.capital

        # Step 3: Check loan adjustments
        for loan in self.loans:
            loan.add_interest_round()
            loan.due_days = max(0, loan.due_days - 1)
            # Automatic collection if days hit 0
            if loan.due_days <= 0 and loan.amount > 0:
                penalty_amount = loan.amount * 1.10
                print(f"\x1b[31m[DEBT ENFORCEMENT] Loan period expired! Bank auto-deducted principal + 10% penalty (₹{penalty_amount:,.2f})\x1b[0m")
                self.company.capital -= penalty_amount
                self.player.total_money = self.company.capital
                loan.repay_loan(loan.amount)

        # Step 4: Investment Yields
        total_interest_payout = 0.0
        for inv in self.investments:
            total_interest_payout += inv.calculate_return()

        self.company.capital += total_interest_payout
        self.player.total_money = self.company.capital

        # Dynamic Game Level Progression Check
        old_level = self.player.experience_level
        net_worth = self.get_company_net_worth()
        
        if net_worth >= 500000.0:
            self.player.experience_level = 4 # Business Empire
        elif net_worth >= 200000.0:
            self.player.experience_level = 3 # Established Company
        elif net_worth >= 100000.0:
            self.player.experience_level = 2 # Growing Business
        else:
            self.player.experience_level = 1 # Small Startup

        if self.player.experience_level > old_level:
            print(f"\n\x1b[35m✨✨ LEVEL UP! You have graduated to Level {self.player.experience_level} - {self.get_level_title()}! ✨✨\x1b[0m")
            print(f"\x1b[35mNew business rules applied: {self.BUSINESS_RULES[self.player.experience_level - 1]}\x1b[0m\n")

        # Compile game analytics state JSON for frontend syncing
        self.sync_dashboard_state()

        return {
            "sales_count": sold_count,
            "revenue": total_sales_revenue,
            "taxes": due_tax,
            "net_revenue": net_retained,
            "wages": total_wages,
            "investment_yields": total_interest_payout
        }

    def get_level_title(self) -> str:
        level_map = {
            1: "Small Startup",
            2: "Growing Business",
            3: "Established Company",
            4: "Business Empire"
        }
        return level_map.get(self.player.experience_level, "Commercial Syndicate")

    def get_company_net_worth(self) -> float:
        """Sums liquid cash, inventory cost basis valuation, and investments values."""
        inv_val = self.inventory.get_valuation() if self.inventory else 0.0
        invs_val = sum(inv.amount for inv in self.investments)
        debt = sum(l.amount for l in self.loans)
        return self.player.total_money + inv_val + invs_val - debt

    # LOAD / SAVE GAMEPLAY STATE (JSON persistence as requested)
    def save_game(self) -> str:
        """Saves current interactive enterprise registers securely into localized JSON states."""
        try:
            # 1. Player
            player_data = {
                "player_id": self.player.player_id,
                "name": self.player.name,
                "contact": self.player.contact,
                "company_name": self.player.company_name,
                "total_money": self.player.total_money,
                "experience_level": self.player.experience_level,
                "day": self.day
            }
            with open(os.path.join(self.data_dir, "player.json"), "w") as f:
                json.dump(player_data, f, indent=2)

            # 2. Company
            company_data = {
                "company_id": self.company.company_id,
                "company_name": self.company.company_name,
                "capital": self.company.capital,
                "branches": self.company.branches
            }
            with open(os.path.join(self.data_dir, "company.json"), "w") as f:
                json.dump(company_data, f, indent=2)

            # 3. Products
            products_data = []
            for prod in self.inventory.products.values():
                products_data.append({
                    "product_id": prod.product_id,
                    "product_name": prod.product_name,
                    "category": prod.category,
                    "cost_price": prod.cost_price,
                    "selling_price": prod.selling_price,
                    "quantity": prod.quantity
                })
            with open(os.path.join(self.data_dir, "products.json"), "w") as f:
                json.dump(products_data, f, indent=2)

            # 4. Employees
            employees_data = []
            for emp in self.employees:
                employees_data.append({
                    "person_id": emp.person_id,
                    "name": emp.name,
                    "contact": emp.contact,
                    "employee_id": emp.employee_id,
                    "designation": emp.designation,
                    "salary": emp.salary,
                    "performance_score": emp.performance_score
                })
            with open(os.path.join(self.data_dir, "employees.json"), "w") as f:
                json.dump(employees_data, f, indent=2)

            # 5. Loans
            loans_data = []
            for loan in self.loans:
                loans_data.append({
                    "loan_id": loan.loan_id,
                    "amount": loan.amount,
                    "interest_rate": loan.interest_rate,
                    "due_days": loan.due_days
                })
            with open(os.path.join(self.data_dir, "loans.json"), "w") as f:
                json.dump(loans_data, f, indent=2)

            # 6. Investments
            investments_data = []
            for inv in self.investments:
                investments_data.append({
                    "investment_id": inv.investment_id,
                    "amount": inv.amount,
                    "return_percentage": inv.return_percentage,
                    "risk_level": inv.risk_level
                })
            with open(os.path.join(self.data_dir, "investments.json"), "w") as f:
                json.dump(investments_data, f, indent=2)

            # 7. Campaigns
            campaigns_data = []
            for c in self.campaigns:
                campaigns_data.append({
                    "campaign_id": c.campaign_id,
                    "campaign_type": c.campaign_type,
                    "budget": c.budget,
                    "reach": c.reach
                })
            with open(os.path.join(self.data_dir, "campaigns.json"), "w") as f:
                json.dump(campaigns_data, f, indent=2)

            self.sync_dashboard_state()
            return f"\x1b[32m✔ File Saved: Successfully saved state to {self.data_dir} files.\x1b[0m"
        except Exception as e:
            return f"\x1b[31m❌ Load/Save Exception: Failed to save game: {e}\x1b[0m"

    def load_game(self) -> bool:
        """Loads business database states from JSON storage. Throws exceptions if missing."""
        try:
            player_file = os.path.join(self.data_dir, "player.json")
            company_file = os.path.join(self.data_dir, "company.json")
            products_file = os.path.join(self.data_dir, "products.json")
            employees_file = os.path.join(self.data_dir, "employees.json")
            loans_file = os.path.join(self.data_dir, "loans.json")
            investments_file = os.path.join(self.data_dir, "investments.json")
            campaigns_file = os.path.join(self.data_dir, "campaigns.json")

            # Validate vital structures
            if not os.path.exists(player_file) or not os.path.exists(company_file):
                raise FileNotFoundError("Corporate Save Game files are missing. Start a new company first!")

            # 1. Player
            with open(player_file, "r") as f:
                p_info = json.load(f)
            self.player = Player(
                person_id=p_info["player_id"],
                name=p_info["name"],
                contact=p_info["contact"],
                company_name=p_info["company_name"]
            )
            self.player.total_money = p_info["total_money"]
            self.player.experience_level = p_info["experience_level"]
            self.day = p_info.get("day", 1)

            # 2. Company
            with open(company_file, "r") as f:
                c_info = json.load(f)
            self.company = Company(
                company_id=c_info["company_id"],
                company_name=c_info["company_name"],
                initial_capital=c_info["capital"]
            )
            self.company.branches = c_info.get("branches", ["Main Headquarters"])

            # 3. Inventory & Products
            self.inventory = Inventory("INV1")
            if os.path.exists(products_file):
                with open(products_file, "r") as f:
                    prods = json.load(f)
                for pr in prods:
                    p = Product(
                        product_id=pr["product_id"],
                        product_name=pr["product_name"],
                        category=pr["category"],
                        cost_price=pr["cost_price"],
                        selling_price=pr["selling_price"],
                        quantity=pr["quantity"]
                    )
                    self.inventory.products[p.product_id] = p

            # 4. Employees
            self.employees = []
            if os.path.exists(employees_file):
                with open(employees_file, "r") as f:
                    emps = json.load(f)
                for e in emps:
                    emp = Employee(
                        person_id=e["person_id"],
                        name=e["name"],
                        contact=e["contact"],
                        employee_id=e["employee_id"],
                        designation=e["designation"],
                        salary=e["salary"]
                    )
                    emp.performance_score = e["performance_score"]
                    self.employees.append(emp)

            # 5. Loans
            self.loans = []
            if os.path.exists(loans_file):
                with open(loans_file, "r") as f:
                    loans = json.load(f)
                for l in loans:
                    loan = Loan(
                        loan_id=l["loan_id"],
                        amount=l["amount"],
                        interest_rate=l["interest_rate"],
                        due_days=l["due_days"]
                    )
                    self.loans.append(loan)

            # 6. Investments
            self.investments = []
            if os.path.exists(investments_file):
                with open(investments_file, "r") as f:
                    investments = json.load(f)
                for inv in investments:
                    investment = Investment(
                        investment_id=inv["investment_id"],
                        amount=inv["amount"],
                        return_percentage=inv["return_percentage"],
                        risk_level=inv["risk_level"]
                    )
                    self.investments.append(investment)

            # 7. Campaigns
            self.campaigns = []
            if os.path.exists(campaigns_file):
                with open(campaigns_file, "r") as f:
                    camp_list = json.load(f)
                for c in camp_list:
                    camp = MarketingCampaign(
                        campaign_id=c["campaign_id"],
                        campaign_type=c["campaign_type"],
                        budget=c["budget"]
                    )
                    camp.reach = c["reach"]
                    self.campaigns.append(camp)

            self.sync_dashboard_state()
            return True
        except FileNotFoundError as ex:
            print(f"\x1b[31m[ERROR] File Not Found: {ex}\x1b[0m")
            raise ex
        except Exception as ex:
            print(f"\x1b[31m[ERROR] Load Failed: {ex}\x1b[0m")
            return False

    # REPORTING (Generators & CSV exports)
    def generate_reports(self) -> str:
        """Generates all standard game business reports and records inside files."""
        out = "=== SYSTEM-WIDE REPORTS GENERATED ===\n"

        # 1. Sales Margin Report
        r1 = Report("R-SLS", "sales profit report")
        products_list = list(self.inventory.products.values())
        r1_formatter = lambda p: f"Item: {p.product_name:<18} | stock: {p.quantity:>3} units | Margin: ₹{p.calculate_profit():>6,.2f} per unit"
        sales_summary = r1.generate_report(products_list, r1_formatter)
        out += f"\n{sales_summary}\n"

        # Export to CSV
        csv_p_path = os.path.join(self.reports_dir, "products_profit_report.csv")
        headers = ["Product ID", "Name", "Category", "Cost price", "Sale price", "Margin", "Stock on Hand", "Potential Profit"]
        rows = []
        for p in self.inventory.products.values():
            rows.append([
                p.product_id, p.product_name, p.category, p.cost_price, 
                p.selling_price, p.calculate_profit(), p.quantity, 
                p.quantity * p.calculate_profit()
            ])
        r1.export_report(csv_p_path, headers, rows)
        out += f"-> Exported products report to CSV: {csv_p_path}\n"

        # 2. Employees Performance Report
        r2 = Report("R-EMP", "employee records")
        r2_formatter = lambda e: f"Employee: {e.name:<18} | Role: {e.designation:<18} | Salary: ₹{e.salary:>5,.2f}/day | Performance: {e.performance_score:>5.1f}/100"
        emp_summary = r2.generate_report(self.employees, r2_formatter)
        out += f"\n{emp_summary}\n"

        # Export to CSV
        csv_e_path = os.path.join(self.reports_dir, "employees_report.csv")
        headers_e = ["ID", "Name", "Contact", "Designation", "Salary", "Score", "Estimated Bonus"]
        rows_e = []
        for e in self.employees:
            rows_e.append([
                e.employee_id, e.name, e.contact, e.designation, 
                e.salary, e.performance_score, e.calculate_bonus()
            ])
        r2.export_report(csv_e_path, headers_e, rows_e)
        out += f"-> Exported employees report to CSV: {csv_e_path}\n"

        # 3. Overall Growth & Valuation Summary CSV
        csv_g_path = os.path.join(self.reports_dir, "growth_report.csv")
        r3 = Report("R-GRW", "company growth report")
        headers_g = ["Date Generated", "Day Number", "Company", "Level", "Liquid Cash", "Inventory Value", "Debts Outstanding", "Net Valuation"]
        debt = sum(l.amount for l in self.loans)
        inv_val = self.inventory.get_valuation()
        rows_g = [[
            r3.generated_date, self.day, self.company.company_name, 
            self.player.experience_level, self.company.capital, 
            inv_val, debt, self.get_company_net_worth()
        ]]
        r3.export_report(csv_g_path, headers_g, rows_g)
        out += f"-> Exported business growth report to CSV: {csv_g_path}\n"

        self.sync_dashboard_state()
        return out

    # DASHBOARD STATE SYNCER
    def sync_dashboard_state(self):
        """Writes real-time diagnostic JSON file for frontend visualization rendering."""
        try:
            val_inv = self.inventory.get_valuation() if self.inventory else 0.0
            val_invs = sum(i.amount for i in self.investments)
            val_debt = sum(l.amount for l in self.loans)
            
            payload = {
                "day": self.day,
                "player": {
                    "name": self.player.name if self.player else "Awaiting setup",
                    "contact": self.player.contact if self.player else "None",
                    "company_name": self.player.company_name if self.player else "TBD",
                    "total_money": self.player.total_money if self.player else 50000.0,
                    "experience_level": self.player.experience_level if self.player else 1,
                    "level_title": self.get_level_title() if self.player else "Small Startup"
                },
                "branches": self.company.branches if self.company else ["Main Headquarters"],
                "financials": {
                    "net_worth": self.get_company_net_worth(),
                    "cash": self.player.total_money if self.player else 50000.0,
                    "inventory_valuation": val_inv,
                    "investments_valuation": val_invs,
                    "debts_outstanding": val_debt,
                    "tax_bracket_percentage": self.select_tax_rate() * 100.0
                },
                "products_count": len(self.inventory) if self.inventory else 3,
                "products_list": [
                    {
                        "id": p.product_id,
                        "name": p.product_name,
                        "category": p.category,
                        "cost_price": p.cost_price,
                        "selling_price": p.selling_price,
                        "quantity": p.quantity,
                        "profit_margin": p.calculate_profit()
                    } for p in (self.inventory.products.values() if self.inventory else [])
                ],
                "employees_list": [
                    {
                        "id": e.employee_id,
                        "name": e.name,
                        "designation": e.designation,
                        "salary": e.salary,
                        "performance_score": e.performance_score,
                        "bonus": e.calculate_bonus()
                    } for e in self.employees
                ],
                "loans_list": [
                    {
                        "id": l.loan_id,
                        "amount": l.amount,
                        "interest_rate": l.interest_rate * 100.0,
                        "due_days": l.due_days
                    } for l in self.loans
                ],
                "investments_list": [
                    {
                        "id": i.investment_id,
                        "amount": i.amount,
                        "return_percentage": i.return_percentage * 100.0,
                        "risk_level": i.risk_level,
                        "loss_risk_desc": i.conduct_risk_analysis()
                    } for i in self.investments
                ],
                "campaigns_list": [
                    {
                        "id": c.campaign_id,
                        "type": c.campaign_type,
                        "budget": c.budget,
                        "reach": c.reach
                    } for c in self.campaigns
                ],
                "companies_ranking": self.list_companies_by_net_worth()
            }

            # Write out to data/dashboard.json
            with open(os.path.join(self.data_dir, "dashboard.json"), "w") as fd:
                json.dump(payload, fd, indent=2)
        except Exception as e:
            # Silence background dashboard logging to avoid clogging client stderr
            pass
