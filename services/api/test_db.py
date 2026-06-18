import asyncio
import sys
from app.core.database import engine

async def main():
    try:
        async with engine.connect() as conn:
            print("Successfully connected to the database!")
            # Let's test running a simple query
            from sqlalchemy import text
            result = await conn.execute(text("SELECT 1;"))
            row = result.fetchone()
            print("DB Connection Test Output:", row[0] if row else "None")
    except Exception as e:
        print("Database connection error:", e)
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
