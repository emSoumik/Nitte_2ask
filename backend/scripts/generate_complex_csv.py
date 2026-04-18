import csv
import random
from datetime import datetime, timedelta

def generate_complex_csv(filename):
    headers = [
        "Date", "Description", "Amount", "Type", "Category", 
        "Client_Name", "Project_ID", "Status", "Tax_Rate", "Currency",
        "Verification_Hash", "Source_Platform", "Audit_Signed", "Payment_Method", "Reference_ID",
        "Budget_Remaining", "Is_Recurring", "Notes", "Geo_Location", "Device_Fingerprint"
    ]
    # Add dummy columns to reach 100
    for i in range(21, 101):
        headers.append(f"Metadata_Field_{i}")

    rows = []
    start_date = datetime(2024, 1, 1)
    
    categories = ["Software", "SaaS", "Hardware", "Travel", "Food", "Marketing", "Income", "Rent"]
    clients = ["Acme Corp", "Globex Inc", "Stark Industries", "Wayne Enterprises", "Upwork", "Turing"]
    
    for i in range(120):
        tx_date = (start_date + timedelta(days=i*2)).strftime("%Y-%m-%d")
        is_credit = random.random() > 0.7
        amount = round(random.uniform(500, 150000 if is_credit else 25000), 2)
        tx_type = "Credit" if is_credit else "Debit"
        category = "Income" if is_credit else random.choice(categories[:-1])
        client = random.choice(clients) if is_credit else "N/A"
        
        row = [
            tx_date, 
            f"TXN-{random.randint(1000,9999)} - {category} for {client}",
            amount, tx_type, category, client,
            f"PRJ-{random.randint(100,500)}", "Completed", "0.18", "INR",
            f"hash_{random.getrandbits(64):x}", random.choice(["Bank", "Stripe", "PayPal"]),
            "True", random.choice(["Bank Transfer", "UPI", "Card"]), f"REF-{i:03}",
            "N/A", "False", "Synthetic demo data", "12.97,77.59", "browser_auth_99"
        ]
        # Fill rest of dummy columns
        for j in range(21, 101):
            row.append(f"val_{i}_{j}")
            
        rows.append(row)

    with open(filename, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)

if __name__ == "__main__":
    generate_complex_csv("freelance_complex_ledger.csv")
    print("Generated freelance_complex_ledger.csv with 100 columns and 120 rows.")
