import sys
import os
from .game import BusinessTycoonGame
from .person import Player, Employee
from .product import Product
from .loan import Loan
from .investment import Investment
from .marketing import MarketingCampaign
from .exceptions import (
    InvalidProductIdError,
    InsufficientFundsError,
    InvalidLoanAmountError,
    ProductOutOfStockError,
    InvalidEmployeeIdError
)

# Colors styling constants
C_BROWN = "\x1b[38;5;130m"
C_CYAN = "\x1b[36m"
C_GREEN = "\x1b[32m"
C_YELLOW = "\x1b[33m"
C_RED = "\x1b[31m"
C_MAGENTA = "\x1b[35m"
C_BOLD = "\x1b[1m"
C_RESET = "\x1b[0m"

def display_banner():
    banner = f"""{C_CYAN}{C_BOLD}
 ██████╗ ██╗   ██╗███████╗██╗███╗   ██╗███████╗███████╗███████╗
 ██╔══██╗██║   ██║██╔════╝██║████╗  ██║██╔════╝██╔════╝██╔════╝
 ██████╔╝██║   ██║███████╗██║██╔██╗ ██║█████╗  ███████╗███████╗
 ██╔══██╗██║   ██║╚════██║██║██║╚██╗██║██╔══╝  ╚════██║╚════██║
 ██████╔╝╚██████╔╝███████║██║██║ ╚████║███████╗███████║███████║
 ╚══════╝  ╚═════╝ ╚══════╝╚═╝╚═╝  ╚═══╝╚══════╝╚══════╝╚══════╝
{C_YELLOW}      ✨✨✨ CORPORATE VENTURES & ACQUISITIONS ✨✨✨
{C_RESET}"""
    print(banner)

def main_loop():
    game = BusinessTycoonGame()
    
    # Check if we can load a saved state first
    loaded = False
    try:
        loaded = game.load_game()
    except Exception:
        pass

    if loaded:
        print(f"{C_GREEN}✔ Previous business progress loaded successfully !{C_RESET}")
    else:
        # Load environment-configured defaults that pass from login flows
        ceo_name = os.environ.get("CEO_NAME", "Tycoon Mogul")
        ceo_contact = os.environ.get("CEO_CONTACT", "mogul@enterprise.corp")
        company_name = os.environ.get("COMPANY_NAME", "Zenith Solutions")
        try:
            start_cap = float(os.environ.get("START_CAPITAL", "50000"))
        except ValueError:
            start_cap = 50000.0
            
        # Start clean career simulation
        game.start_game(ceo_name, ceo_contact, company_name, start_cap)
        game.sync_dashboard_state()

    while True:
        display_banner()
        print(f"[{C_GREEN}DAY {game.day}{C_RESET}] | Profile: {C_BOLD}{game.player.name}{C_RESET} | Company: {C_BOLD}{game.company.company_name}{C_RESET} | Tier: {C_CYAN}{game.get_level_title()}{C_RESET}")
        print(f"Cash capital Bank balance: {C_GREEN}₹{game.player.total_money:,.2f}{C_RESET} | Branches: {len(game.company.branches)} | Employees: {len(game.employees)}")
        print("--------------------------------------------------------------------------------")
        print(f" 1.  {C_BOLD}Player Management{C_RESET}")
        print(f" 2.  {C_BOLD}Company Management{C_RESET}")
        print(f" 3.  {C_BOLD}Product Management{C_RESET}")
        print(f" 4.  {C_BOLD}Inventory & Warehouses{C_RESET}")
        print(f" 5.  {C_BOLD}Employee Management{C_RESET}")
        print(f" 6.  {C_BOLD}Loan Financing{C_RESET}")
        print(f" 7.  {C_BOLD}Investment Portfolio{C_RESET}")
        print(f" 8.  {C_BOLD}Marketing Campaigns{C_RESET}")
        print(f" 9.  {C_BOLD}Financial Reports & CSV Audits{C_RESET}")
        print(f"10.  {C_GREEN}Next Day (Simulate Commercial Cycle){C_RESET}")
        print(f"11.  {C_YELLOW}Save Business State{C_RESET}")
        print(f"12.  {C_YELLOW}Load Saved Business State{C_RESET}")
        print(f"13.  {C_RED}Exit Game{C_RESET}")
        print("--------------------------------------------------------------------------------")
        
        try:
            choice = input("Enter option [1-13]: ").strip()
            if not choice:
                continue

            if choice == "1":
                # Player Management
                print(f"\n{C_MAGENTA}=== PLAYER MANAGEMENT ==={C_RESET}")
                print("1. View Employee-Player Profile summary")
                print("2. Update personal contact information")
                sub = input("Select Sub-choice [1-2]: ").strip()
                if sub == "1":
                    print(game.player.view_profile())
                elif sub == "2":
                    name = input("Enter new Player Name: ").strip()
                    contact = input("Enter new Contact email/phone: ").strip()
                    # Encapsulation updates
                    game.player.update_details(name=name, contact=contact)
                    print(f"{C_GREEN}✔ Contact details revised.{C_RESET}")
                else:
                    print(f"{C_RED}Invalid choice.{C_RESET}")

            elif choice == "2":
                # Company Management
                print(f"\n{C_CYAN}=== COMPANY MANAGEMENT ==={C_RESET}")
                print(f"Entity ID: {game.company.company_id}")
                print(f"Trading Name: {C_BOLD}{game.company.company_name}{C_RESET}")
                print(f"Total branches: {len(game.company.branches)}")
                for i, b in enumerate(game.company.branches, 1):
                    print(f"  {i}. {b}")
                print(f"Company cash holdings: ₹{game.company.capital:,.2f}")
                print(f"Aggregate valuation: {C_GREEN}₹{game.get_company_net_worth():,.2f}{C_RESET}")
                print("1. Buy/Expand branch (Costs ₹25,000)")
                print("2. Display game-wide corporate statistics")
                print("3. View Global Corporate Leaderboard (Sorted by Net Worth)")
                sub = input("Select sub-choice [1-3]: ").strip()
                if sub == "1":
                    b_name = input("Enter unique branch name (e.g. Mumbai, Berlin): ").strip()
                    if not b_name:
                        print(f"{C_RED}Branch name cannot be empty.{C_RESET}")
                        continue
                    # Expansions cost ₹25,000 as preset
                    cost = 25000.0
                    if game.company.capital < cost:
                        raise InsufficientFundsError(cost, game.company.capital, "Company expansion halted")
                    
                    expanded = game.company.expand_business(b_name, cost)
                    if expanded:
                        # Sync player total money
                        game.player.total_money = game.company.capital
                        game.player.experience_level = max(game.player.experience_level, 2)
                        print(f"{C_GREEN}✔ Expansion successful! Opened New Store branch: '{b_name}'!{C_RESET}")
                elif sub == "2":
                    print(game.company.get_global_stats())
                elif sub == "3":
                    print(f"\n{C_YELLOW}=== GLOBAL CORPORATE LEADERBOARD ==={C_RESET}")
                    leaderboard = game.list_companies_by_net_worth()
                    for rank, comp in enumerate(leaderboard, 1):
                        marker = f"{C_CYAN}⭐ [YOU]{C_RESET}" if comp["type"] == "Player" else f"  [RIVAL]"
                        print(f"{rank:2d}. {comp['company_name']:18} | CEO: {comp['owner_name']:14} | Branches: {comp['branches_count']} | Valuation: {C_GREEN}₹{comp['net_worth']:,.2f}{C_RESET} {marker}")
                    print("====================================")

            elif choice == "3":
                # Product Management
                print(f"\n{C_YELLOW}=== PRODUCT MANAGEMENT ==={C_RESET}")
                print("1. Add/Register new product specification SKU")
                print("2. Search product recursively by substring")
                print("3. Filter profitable items (Margins >= ₹100)")
                print("4. Sort products by profitability")
                sub = input("Select sub-choice [1-4]: ").strip()
                if sub == "1":
                    pid = input("Enter Product ID (e.g. PR4): ").strip().upper()
                    if not pid:
                        raise ValueError("Product ID required.")
                    if pid in game.inventory.products:
                        print(f"{C_RED}Item with ID {pid} already registered.{C_RESET}")
                        continue
                    
                    name = input("Enter Product Name: ").strip()
                    category = input("Enter Product Category (e.g. Stationery, Apparel): ").strip()
                    cost = float(input("Enter purchase Cost price (₹): ").strip())
                    sell = float(input("Enter target selling retail price (₹): ").strip())
                    if cost <= 0 or sell <= 0:
                        raise ValueError("Prices must be positive numbers.")
                    
                    new_prod = Product(pid, name, category, cost, sell, 0)
                    game.inventory.products[pid] = new_prod
                    print(f"{C_GREEN}✔ Registered Product SKU '{name}' successfully.{C_RESET}")
                    
                elif sub == "2":
                    query = input("Enter product search query: ").strip()
                    prod_list = list(game.inventory.products.values())
                    # Demonstrate recursive search
                    res = game.search_products_recursive(prod_list, query, 0)
                    if res:
                        print(f"{C_GREEN}Found Product recursively: {C_RESET}{res}")
                    else:
                        print(f"{C_RED}No product names match '{query}' recursures.{C_RESET}")
                        
                elif sub == "3":
                    # Demonstrate list comprehensions
                    profitable_list = game.view_profitable_products_comprehension(100.0)
                    print(f"{C_BOLD}Profitable SKU margins (>= ₹100.00):{C_RESET}")
                    for p in profitable_list:
                        print(f" - {p.product_name} | Profit Margin: ₹{p.calculate_profit():,.2f}")
                        
                elif sub == "4":
                    # Demonstrate lambda sorting
                    sorted_list = game.list_products_by_profitability()
                    print(f"{C_BOLD}Registered items sorted by Profitability Margin:{C_RESET}")
                    for i, p in enumerate(sorted_list, 1):
                        print(f" {i:2d}. {p.product_name:<18} | Profit Margins: ₹{p.calculate_profit():>6,.2f} (Retail: ₹{p.selling_price:,.2f})")

            elif choice == "4":
                # Inventory Management
                print(f"\n{C_BROWN}=== WAREHOUSE & INVENTORY ==={C_RESET}")
                print("1. View overall inventory status report")
                print("2. Purchase/Order incoming stock units")
                sub = input("Select sub-choice [1-2]: ").strip()
                if sub == "1":
                    print(game.inventory.check_inventory())
                    print(f"Aggregate distinct categories stocked: {C_CYAN}{game.inventory.get_categories()}{C_RESET}")
                    print(f"Total current stock asset valuation: {C_GREEN}₹{game.inventory.get_valuation():,.2f}{C_RESET}")
                elif sub == "2":
                    pid = input("Enter product ID to stock: ").strip().upper()
                    if pid not in game.inventory.products:
                        raise InvalidProductIdError(pid)
                    qty = int(input("Enter item quantities to purchase: ").strip())
                    if qty <= 0:
                        raise ValueError("Quantities must represent positive values.")
                    
                    prod = game.inventory.products[pid]
                    cost_total = prod.cost_price * qty
                    
                    if game.company.capital < cost_total:
                        raise InsufficientFundsError(cost_total, game.company.capital, f"Halting stock purchase of {prod.product_name}")
                    
                    # Deduct cash & increment stock
                    game.company.capital -= cost_total
                    game.inventory.add_stock(pid, qty)
                    # Sync player capital
                    game.player.total_money = game.company.capital
                    print(f"{C_GREEN}✔ Purchased {qty} units of '{prod.product_name}' for ₹{cost_total:,.2f}.{C_RESET}")

            elif choice == "5":
                # Employee Management
                print(f"\n{C_CYAN}=== CORPORATE STAFFING ==={C_RESET}")
                print("1. Add/Hire a new employee role")
                print("2. View active employee roster sorted by Performance")
                print("3. Search employee recursively by name")
                print("4. Fire/Discharge an employee ID")
                print("5. Promote / Increase employee score manually")
                sub = input("Select sub-choice [1-5]: ").strip()
                if sub == "1":
                    eid = input("Enter unique Employee ID (e.g. EMP3): ").strip().upper()
                    if any(e.employee_id == eid for e in game.employees):
                        print(f"{C_RED}Employee ID already registered.{C_RESET}")
                        continue
                    name = input("Enter employee full name: ").strip()
                    contact = input("Enter employee phone/contact: ").strip()
                    role = input("Enter designation/specialty: ").strip()
                    salary = float(input("Enter daily payroll salary scale (₹): ").strip())
                    if salary <= 0:
                        raise ValueError("Salary must be a positive scale.")
                    
                    new_staff = Employee(person_id=f"P_{eid}", name=name, contact=contact, employee_id=eid, designation=role, salary=salary)
                    game.employees.append(new_staff)
                    print(f"{C_GREEN}✔ Hired '{name}' as {role}. Payroll: ₹{salary:,.2f}/day{C_RESET}")
                elif sub == "2":
                    # Sort via Lambda
                    for emp in game.list_employees_by_performance():
                        print(emp.display_details() + f" | Annual Bonus: ₹{emp.calculate_bonus():,.2f}")
                elif sub == "3":
                    query = input("Enter employee search query: ").strip()
                    res = game.search_employees_recursive(game.employees, query, 0)
                    if res:
                        print(f"{C_GREEN}Found Employee recursively: {C_RESET}{res.display_details()}")
                    else:
                        print(f"{C_RED}No active workers match '{query}' recursively.{C_RESET}")
                elif sub == "4":
                    eid = input("Enter employee ID to discharge: ").strip().upper()
                    matched = [e for e in game.employees if e.employee_id == eid]
                    if not matched:
                        raise InvalidEmployeeIdError(eid)
                    game.employees.remove(matched[0])
                    print(f"{C_GREEN}✔ Employee ID {eid} discharged from roster.{C_RESET}")
                elif sub == "5":
                    eid = input("Enter employee ID to promote performance: ").strip().upper()
                    matched = [e for e in game.employees if e.employee_id == eid]
                    if not matched:
                        raise InvalidEmployeeIdError(eid)
                    bonus_score = float(input("Enter performance score delta bonus (+5.0 to +30.0): ").strip())
                    matched[0].update_performance(bonus_score)
                    print(f"{C_GREEN}✔ Employee {matched[0].name} performance tier updated to: {matched[0].performance_score}/100{C_RESET}")

            elif choice == "6":
                # Loan Management
                print(f"\n{C_BROWN}=== DEBT LIABILITY & FINANCING ==={C_RESET}")
                print("1. View current active liabilities")
                print("2. Apply for a corporate loan")
                print("3. Repay / amortize a debt interest")
                sub = input("Select sub-choice [1-3]: ").strip()
                if sub == "1":
                    if not game.loans:
                        print("Your company carries no negative debt balances.")
                    for loan in game.loans:
                        print(loan)
                elif sub == "2":
                    loan_id = f"L{len(game.loans) + 1}"
                    amount = float(input("Enter principal funding loan amount (₹): ").strip())
                    
                    # Maximum borrowing caps depend on levels
                    cap_limit = game.player.experience_level * 100000.0
                    l = Loan(loan_id)
                    l.apply_loan(amount, cap_limit) # may trigger InvalidLoanAmountError
                    
                    game.company.capital += amount
                    game.player.total_money = game.company.capital
                    game.loans.append(l)
                    print(f"{C_GREEN}✔ Corporate financing of ₹{amount:,.2f} applied. Balance increased.{C_RESET}")
                elif sub == "3":
                    if not game.loans:
                        print("No debts to repay.")
                        continue
                    for i, l in enumerate(game.loans):
                        print(f"  [{i}]: {l}")
                    val_idx = int(input("Select loan index key: ").strip())
                    if val_idx < 0 or val_idx >= len(game.loans):
                        raise IndexError("Index out of registered financing boundaries.")
                    
                    cash_pay = float(input("Enter loan payback capital (₹): ").strip())
                    if cash_pay <= 0:
                        raise ValueError("Repayment must be postive capital.")
                    
                    if game.company.capital < cash_pay:
                        raise InsufficientFundsError(cash_pay, game.company.capital, "Loan repayment suspended")
                    
                    l = game.loans[val_idx]
                    deducted = l.repay_loan(cash_pay)
                    game.company.capital -= deducted
                    game.player.total_money = game.company.capital
                    
                    # Clean up resolved debt
                    if l.amount <= 0:
                        game.loans.remove(l)
                    print(f"{C_GREEN}✔ Repaid ₹{deducted:,.2f} model debt base capital.{C_RESET}")

            elif choice == "7":
                # Investment Portfolio
                print(f"\n{C_GREEN}=== PORTFOLIO & ASSETS ==={C_RESET}")
                print("1. Review investments list")
                print("2. Allocate capital to seed investments")
                sub = input("Select sub-choice [1-2]: ").strip()
                if sub == "1":
                    if not game.investments:
                        print("No capital allocated to investment vehicles.")
                    for inv in game.investments:
                        print(inv)
                        print(f"  {inv.conduct_risk_analysis()}")
                elif sub == "2":
                    inv_id = f"INV{len(game.investments) + 1}"
                    capital_spent = float(input("Enter capital allocation amount (₹): ").strip())
                    if capital_spent <= 0:
                        raise ValueError("Capital must be positive.")
                    
                    if game.company.capital < capital_spent:
                        raise InsufficientFundsError(capital_spent, game.company.capital, "Investment allocation aborted")
                    
                    risk = input("Select risk category [Low / Medium / High]: ").strip()
                    if risk.lower() not in ["low", "medium", "high"]:
                        raise ValueError("Invalid investment risk category selected.")
                    
                    new_inv = Investment(inv_id)
                    new_inv.invest(capital_spent, risk)
                    
                    game.company.capital -= capital_spent
                    game.player.total_money = game.company.capital
                    game.investments.append(new_inv)
                    print(f"{C_GREEN}✔ Invested ₹{capital_spent:,.2f} successfully.{C_RESET}")

            elif choice == "8":
                # Marketing Management
                print(f"\n{C_MAGENTA}=== BRAND MARKETING OPERATIONS ==={C_RESET}")
                print("1. View active marketing campaigns")
                print("2. Launch a new campaign")
                sub = input("Select sub-choice [1-2]: ").strip()
                if sub == "1":
                    if not game.campaigns:
                        print("No marketing campaigns active currently.")
                    for c in game.campaigns:
                        print(c)
                elif sub == "2":
                    camp_id = f"CMP{len(game.campaigns) + 1}"
                    ctype = input("Select campaign channel [Social Media / Newspaper / TV Ads]: ").strip()
                    if ctype.lower() not in ["social media", "newspaper", "tv ads"]:
                        raise ValueError("Invalid campaign channel selection.")
                    
                    budget = float(input("Enter campaign budget allocation (₹): ").strip())
                    if budget <= 0:
                        raise ValueError("Budget must be a positive number.")
                    
                    if game.company.capital < budget:
                        raise InsufficientFundsError(budget, game.company.capital, "Marketing launch failed")
                    
                    campaign = MarketingCampaign(camp_id)
                    campaign.launch_campaign(ctype, budget)
                    
                    game.company.capital -= budget
                    game.player.total_money = game.company.capital
                    game.campaigns.append(campaign)
                    print(f"{C_GREEN}✔ Campaign blitz launched! Reaching estimated {campaign.reach:,} customers.{C_RESET}")

            elif choice == "9":
                # Report Management
                print(f"\n{C_CYAN}=== CORPORATE AUDIT SERVICES ==={C_RESET}")
                results = game.generate_reports()
                print(results)
                print(f"{C_GREEN}✔ Reports successfully calculated, formatted, and exported as CSV in {game.reports_dir}/ folder.{C_RESET}")

            elif choice == "10":
                # Simulate Days
                print(f"\n{C_YELLOW}=== SIMULATING BUSINESS CYCLE DAY {game.day} -> {game.day + 1} ==={C_RESET}")
                res = game.next_day()
                
                print(f"Sales conversions: {C_BOLD}{res['sales_count']}{C_RESET} units sold")
                print(f"Gross Turnover: \x1b[32m₹{res['revenue']:,.2f}\x1b[0m")
                print(f"Corporate taxes paid: \x1b[31m₹{res['taxes']:,.2f}\x1b[0m (Rate: {game.select_tax_rate()*100:.1f}%)")
                print(f"Daily payroll staff wages paid: \x1b[31m₹{res['wages']:,.2f}\x1b[0m")
                if res['investment_yields'] > 0:
                    print(f"Investment interest yields received: \x1b[32m₹{res['investment_yields']:,.2f}\x1b[0m")
                elif res['investment_yields'] < 0:
                    print(f"Investment asset losses sustained: \x1b[31m₹{abs(res['investment_yields']):,.2f}\x1b[0m")
                
                print(f"\nNew bank balance: \x1b[32m₹{game.player.total_money:,.2f}\x1b[0m")
                print(f"Enterprise evaluation assets net worth: \x1b[32m₹{game.get_company_net_worth():,.2f}\x1b[0m")

            elif choice == "11":
                # Save
                res = game.save_game()
                print(res)

            elif choice == "12":
                # Load
                success = game.load_game()
                if success:
                    print(f"{C_GREEN}✔ Saved Game Loaded: Successfully synchronized active corporate database registers.{C_RESET}")

            elif choice == "13":
                # Exit
                print(f"\n{C_MAGENTA}Thank you for playing Business Tycoon! Retiring with net worth worth ₹{game.get_company_net_worth():,.2f}. Farewell, Corporate Leader!{C_RESET}\n")
                sys.exit(0)

            else:
                print(f"{C_RED}❌ Incorrect User Input: Option '{choice}' not matched on menu scales.{C_RESET}")

        except InvalidProductIdError as ex:
            print(f"\n{C_RED}[GAME ERROR] {ex.message}{C_RESET}\n")
        except InsufficientFundsError as ex:
            print(f"\n{C_RED}[FINANCE ERROR] {ex.message}{C_RESET}\n")
        except InvalidLoanAmountError as ex:
            print(f"\n{C_RED}[FINANCING ERROR] {ex.message}{C_RESET}\n")
        except ProductOutOfStockError as ex:
            print(f"\n{C_RED}[INVENTORY ERROR] {ex.message}{C_RESET}\n")
        except InvalidEmployeeIdError as ex:
            print(f"\n{C_RED}[STAFFING ERROR] {ex.message}{C_RESET}\n")
        except ValueError as ex:
            print(f"\n{C_RED}[VALUE EXCEPTION] Incorrect parameters, invalid scale formats: {ex}{C_RESET}\n")
        except Exception as ex:
            print(f"\n{C_RED}[SYSTEM ERROR] An unexpected exception was raised: {ex}{C_RESET}\n")
        
        # Always synchronize dashboard JSON file after any successfully executed or attempted command
        try:
            game.sync_dashboard_state()
        except Exception:
            pass
            
        # Print a synchronization spacer instead of blocking stdin with interactive input
        print("\n=== SYSTEM RETURNING TO MAIN CONTROLS // COMMAND SYNCHRONIZED ===")

if __name__ == "__main__":
    main_loop()
