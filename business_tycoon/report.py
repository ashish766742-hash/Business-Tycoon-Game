import csv
import datetime
from .decorators import log_report_generation

class Report:
    def __init__(self, report_id: str, report_type: str):
        self.report_id = report_id
        self.report_type = report_type # daily sales, profit, employee list, inventory audit, company growth
        self.generated_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    @staticmethod
    def record_generator(records):
        """Python generator: yields one record at a time to satisfy memory-efficient requirements."""
        for rec in records:
            yield rec

    @log_report_generation
    def generate_report(self, records, record_formatter_func) -> str:
        """Processes the rows generator to build a beautifully compiled console summary."""
        res = f"===============================================\n"
        res += f"REPORT ID: {self.report_id} | TYPE: {self.report_type.upper()}\n"
        res += f"GENERATED: {self.generated_date}\n"
        res += f"===============================================\n"

        generatorInstance = self.record_generator(records)
        count = 0
        for item in generatorInstance:
            res += record_formatter_func(item) + "\n"
            count += 1
        
        res += f"===============================================\n"
        res += f"Total registered records processed: {count}\n"
        res += f"===============================================\n"
        return res

    def export_report(self, filepath: str, headers: list, rows: list) -> bool:
        """Writes audit fields directly into a standard CSV file."""
        try:
            with open(filepath, mode="w", newline="", encoding="utf-8") as file:
                writer = csv.writer(file)
                writer.writerow(headers)
                
                # Use our records generator to write row by row
                gen = self.record_generator(rows)
                for row in gen:
                    writer.writerow(row)
            return True
        except Exception as e:
            print(f"\x1b[31mError exporting CSV: {e}\x1b[0m")
            return False

    def __str__(self) -> str:
        return f"Report {self.report_id} | Core Audit: {self.report_type} [Date: {self.generated_date}]"

    def __repr__(self) -> str:
        return f"Report(id={self.report_id}, type={self.report_type})"
