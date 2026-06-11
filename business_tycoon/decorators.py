import functools
import datetime

def log_purchase(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        res = func(*args, **kwargs)
        # Assuming args[0] is self (e.g., Inventory or Game) and we can log what happened
        print(f"\x1b[32m[LOG {timestamp}] Product Stock Purchase recorded successfully.\x1b[0m")
        return res
    return wrapper

def log_sale(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        res = func(*args, **kwargs)
        print(f"\x1b[32m[LOG {timestamp}] Product Sale processed successfully.\x1b[0m")
        return res
    return wrapper

def log_loan_approval(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        res = func(*args, **kwargs)
        print(f"\x1b[33m[LOG {timestamp}] Loan approved and capital transferred.\x1b[0m")
        return res
    return wrapper

def log_report_generation(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        res = func(*args, **kwargs)
        print(f"\x1b[36m[LOG {timestamp}] Standard Business Report compiled successfully.\x1b[0m")
        return res
    return wrapper
