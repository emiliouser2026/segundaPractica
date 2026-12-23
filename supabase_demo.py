import os

from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

if not url or not key:
    raise RuntimeError("Set SUPABASE_URL and SUPABASE_KEY in your .env file")

supabase = create_client(url, key)
print("Conexion exitosa a Supabase")

response = supabase.table("Inmuebles").select("*").execute()
print(response.data)

# This insert runs each time the script is executed.
supabase.table("Inmuebles").insert(
    {"nombre": "Pedro Gil", "carrera": "Ing. Civil"}
).execute()
