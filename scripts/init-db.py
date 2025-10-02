import os
from datetime import datetime

# This script initializes the database with Prisma
# Run with: python scripts/init-db.py

def main():
    print("[v0] Starting database initialization...")
    
    # Generate Prisma Client
    print("[v0] Generating Prisma Client...")
    os.system("npx prisma generate")
    
    # Push schema to database
    print("[v0] Pushing schema to database...")
    os.system("npx prisma db push --skip-generate")
    
    print("[v0] Database initialization completed!")
    print(f"[v0] Timestamp: {datetime.now().isoformat()}")

if __name__ == "__main__":
    main()
