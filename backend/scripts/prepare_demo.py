import sys
import os
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(backend_dir))

from services.storage import seed_demo_data
from tests.test_trust import test_hash_consistency, test_tamper_detection

def main():
    print("--- 2ASK Ledger Demo Preparation ---")
    
    # 1. Seed Database
    print("\n[1/2] Seeding database with demo narrative data...")
    try:
        seed_demo_data()
    except Exception as e:
        print(f"Error seeding data: {e}")
        return

    # 2. Run Trust Tests
    print("\n[2/2] Running Cryptographic Trust Layer tests...")
    try:
        test_hash_consistency()
        print("[PASS] Hash Consistency")
        test_tamper_detection()
        print("[PASS] Tamper Detection")
    except Exception as e:
        print(f"Error in trust tests: {e}")
        return

    print("\n--- Preparation Complete ---")
    print("Dashboard figures should now match the demo script:")
    print("- Total Income: Rs 2,40,000")
    print("- Total Expenses: Rs 1,55,000")
    print("- Active Invoices: 2 Sent, 1 Paid")
    print("\nYou are ready for the presentation.")

if __name__ == "__main__":
    main()
