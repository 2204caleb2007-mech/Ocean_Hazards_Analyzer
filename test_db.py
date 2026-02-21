from sqlalchemy import create_engine
import sys

combos = [
    "postgresql://admin:ocean2025@localhost:5432/ocean_hazards",
    "postgresql://postgres:ocean2025@localhost:5432/ocean_hazards",
    "postgresql://postgres:password@localhost:5432/ocean_hazards",
    "postgresql://admin:password@localhost:5432/ocean_hazards",
    "postgresql://postgres:admin@localhost:5432/ocean_hazards",
]

for url in combos:
    try:
        engine = create_engine(url)
        conn = engine.connect()
        print(f"SUCCESS with {url}")
        conn.close()
        sys.exit(0)
    except Exception as e:
        print(f"FAILED {url}: {str(e)[:100]}")

print("All combinations failed.")
sys.exit(1)
