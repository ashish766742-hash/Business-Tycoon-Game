import random

class MarketingCampaign:
    def __init__(self, campaign_id: str, campaign_type: str = "TBD", budget: float = 0.0):
        self.campaign_id = campaign_id
        self.campaign_type = campaign_type # Social Media, Newspaper, TV Ads
        self.budget = float(budget)
        self.reach = 0 # Unique views/leads

    def launch_campaign(self, campaign_type: str, budget: float):
        """Launches a corporate ad blitz."""
        self.campaign_type = campaign_type
        self.budget = float(budget)
        
        # Calculate reach depending on budget efficiency
        if campaign_type.lower() == "social media":
            # ₹1 can reach 5 people
            self.reach = int(budget * random.uniform(4.5, 6.0))
        elif campaign_type.lower() == "newspaper":
            # ₹1 can reach 2 people
            self.reach = int(budget * random.uniform(1.8, 2.5))
        elif campaign_type.lower() == "tv ads":
            # Highly effective on mass scale but high threshold
            self.reach = int(budget * random.uniform(8.0, 12.0))
        else:
            self.reach = int(budget * 1.5)

    def calculate_impact(self) -> float:
        """Calculates a customer demand multiplier to boost standard transaction volumes."""
        if self.budget <= 0:
            return 1.0
        
        # Reach translates to conversion percentage.
        # Max sales multiplier can go up to 2.5x
        efficiency = min(self.reach / 100000.0, 1.5)
        return 1.0 + efficiency

    def __str__(self) -> str:
        return f"Campaign {self.campaign_id} [{self.campaign_type}] | Spent: ₹{self.budget:,.2f} | Est. Reach: {self.reach:,} customers"

    def __repr__(self) -> str:
        return f"Campaign(id={self.campaign_id}, type={self.campaign_type}, reach={self.reach})"
