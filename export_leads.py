import csv
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client


load_dotenv()

url = os.environ.get("SUPABASE_URL")
secret_key = os.environ.get("SUPABASE_SECRET_KEY")
if not url or not secret_key:
    raise RuntimeError("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env")

supabase = create_client(url, secret_key)
rows = (
    supabase.table("leads")
    .select("id,created_at,nombre,correo")
    .order("created_at", desc=True)
    .execute()
    .data
)

output_path = Path("leads_export.csv")
with output_path.open("w", newline="", encoding="utf-8") as output_file:
    writer = csv.DictWriter(
        output_file,
        fieldnames=["id", "created_at", "nombre", "correo"],
    )
    writer.writeheader()
    writer.writerows(rows)

print(f"Exported {len(rows)} leads to {output_path}")
