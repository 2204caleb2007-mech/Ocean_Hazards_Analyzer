from sqlalchemy import create_engine
import sys

combos = [
    "postgresql://admin:ocean2025@localhost:5432/ocean_hazards",
    "postgresql://postgres:ocean2025@localhost:5432/ocean_hazards",
    "postgresql://admin:password@localhost:5432/ocean_hazards",
    "postgresql://postgres:password@localhost:5432/ocean_hazards",
    "postgresql://admin@localhost:5432/ocean_hazards",
    "postgresql://postgres@localhost:5432/ocean_hazards",
    "postgresql://admin:ocean2025@127.0.0.1:5432/ocean_hazards",
    "postgresql://postgres:ocean2025@127.0.0.1:5432/ocean_hazards",
]

for url in combos:
    try:
        engine = create_engine(url)
        conn = engine.connect()
        print(f"SUCCESS with {url}")
        conn.close()
        sys.exit(0)
    except Exception as e:
        # Check if it's a password error or a DB missing error
        msg = str(e)
        if "database \"ocean_hazards\" does not exist" in msg:
             print(f"DATABASE MISSING with {url}")
             # Try connecting to 'postgres' DB just to see if credentials work
             try:
                 base_url = url.rsplit('/', 1)[0] + '/postgres'
                 e2 = create_engine(base_url)
                 c2 = e2.connect()
                 print(f"CREDENTIALS OK with {url} (but DB 'ocean_hazards' missing)")
                 c2.close()
             except:
                 pass
        else:
             print(f"FAILED {url}: {msg[:100]}")

print("All combinations failed.")
sys.exit(1)
