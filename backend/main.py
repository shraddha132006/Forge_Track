from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import io
import os
import httpx
from dotenv import load_dotenv
from typing import List, Optional
from agent import agent

load_dotenv()

app = FastAPI()

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase Setup (using httpx for direct REST calls to avoid heavy SDK dependencies)
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")

async def supabase_query(table: str, method: str = "GET", data: dict = None, params: dict = None):
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    
    async with httpx.AsyncClient() as client:
        if method == "GET":
            response = await client.get(url, headers=headers, params=params)
        elif method == "POST":
            response = await client.post(url, headers=headers, json=data)
        
        if response.status_code not in [200, 201]:
            raise HTTPException(status_code=response.status_code, detail=response.text)
        return response.json()

@app.get("/")
async def root():
    return {"message": "ForgeTrack AI Backend is running (Lean Mode)"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")
            
        # Get sheet names for Excel if possible
        sheets = []
        if file.filename.endswith(('.xls', '.xlsx')):
            xl = pd.ExcelFile(io.BytesIO(contents))
            sheets = xl.sheet_names

        return {
            "type": "csv" if file.filename.endswith('.csv') else "excel",
            "sheets": sheets,
            "columns": df.columns.tolist(),
            "sample": df.head(5).where(pd.notnull(df), None).to_dict(orient='records')
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/process-sheet")
async def process_sheet(
    file: UploadFile = File(...), 
    sheet_name: Optional[str] = Form(None)
):
    contents = await file.read()
    try:
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents), sheet_name=sheet_name)
        
        # Call AI Agent to identify columns
        analysis = agent.identify_columns(df)
        
        # Fetch existing sessions to check for conflicts
        # In a real app, you'd filter by date range
        # existing_sessions = await supabase_query("sessions")
        # dates = [s['date'] for s in existing_sessions]
        
        return {
            "columns": df.columns.tolist(),
            "analysis": analysis,
            "sample": df.head(5).where(pd.notnull(df), None).to_dict(orient='records'),
            "message": "AI analysis complete."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
