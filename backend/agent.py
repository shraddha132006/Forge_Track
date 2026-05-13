import pandas as pd
import os
import google.generativeai as genai
import json
from dotenv import load_dotenv

load_dotenv()

class AttendanceAgent:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    def identify_columns(self, df):
        """
        Uses Gemini to identify which columns represent USN, Name, and Presence/Dates.
        """
        if not self.model:
            return {"error": "GEMINI_API_KEY not configured"}

        columns = df.columns.tolist()
        # Take a larger sample for better analysis
        sample_data = df.head(10).to_dict(orient='records')

        prompt = f"""
        Analyze the following column headers and sample data from an attendance sheet.
        Identify which column corresponds to:
        1. USN (Unique Student Number) - usually looks like '4SH...' or contains 'USN'
        2. Student Name - contains names
        3. Attendance dates - columns that represent individual sessions, usually contain dates or session numbers, 
           and have values like 'P', 'A', '1', '0', 'Present', 'Absent'.

        Columns: {columns}
        Sample Data: {sample_data}

        Return the result as a raw JSON object (no markdown formatting) with exactly these keys: 
        'usn_col', 'name_col', 'date_cols' (list of column names).
        """

        try:
            response = self.model.generate_content(prompt)
            # Clean up response if it contains markdown code blocks
            text = response.text.replace('```json', '').replace('```', '').strip()
            return json.loads(text)
        except Exception as e:
            return {"error": str(e)}

    def detect_conflicts(self, df, identified_cols, existing_sessions):
        """
        Detects if any sessions in the spreadsheet already exist in the database.
        existing_sessions should be a list of dates.
        """
        conflicts = []
        spreadsheet_dates = identified_cols.get('date_cols', [])
        
        for date in spreadsheet_dates:
            # Note: In a real app, you'd normalize date formats here
            if date in existing_sessions:
                conflicts.append({
                    "date": date,
                    "message": f"Session on {date} already exists in the database."
                })
        
        return conflicts

    def infer_missing_dates(self, days_of_week, count):
        """
        If columns have no headers, infer dates based on start date and class frequency.
        """
        if not self.model: return []
        
        prompt = f"""
        Given that a class is held on {days_of_week}, generate a list of the next {count} 
        sequential dates starting from today.
        Return as a JSON list of strings in YYYY-MM-DD format.
        """
        try:
            response = self.model.generate_content(prompt)
            text = response.text.replace('```json', '').replace('```', '').strip()
            return json.loads(text)
        except:
            return []

agent = AttendanceAgent()
