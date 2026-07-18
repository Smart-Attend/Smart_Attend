import datetime
from pymongo import MongoClient

def display_daily_attendance_table():
    # -------------------------------
    # 1. Connect to MongoDB
    # -------------------------------
    try:
        client = MongoClient("mongodb://localhost:27017/")
        db = client["CollegeAttendanceDB"]
        attendance_col = db["attendance"]
    except Exception as e:
        print(f"❌ Database Connection Error: {e}")
        return

    print("\n🖥️  --- View Class Attendance Dashboard ---")
    
    # -------------------------------
    # 2. Collect Filters
    # -------------------------------
    try:
        year = int(input("Enter Admission Year (e.g., 2023): ").strip())
    except ValueError:
        print("❌ Invalid input. Year must be a number.")
        return
        
    course = input("Enter Department/Course (e.g., CSE): ").strip().upper()
    section = input("Enter Section (e.g., C): ").strip().upper()
    date_str = input("Enter Date (YYYY-MM-DD) or press Enter for today: ").strip()

    if not date_str:
        date_str = datetime.date.today().isoformat()

    # -------------------------------
    # 3. Query the Database Sheet
    # -------------------------------
    sheet = attendance_col.find_one({
        "date": date_str,
        "admission_year": year,
        "course": course,
        "section": section
    })

    if not sheet:
        print(f"\n❌ No attendance records found for {course}-{section} on {date_str}.")
        return

    # -------------------------------
    # 4. Print Clean Structured Table to Screen
    # -------------------------------
    print("\n" + "="*55)
    print(f"  📌 ATTENDANCE LIVE FEED | DATE: {date_str}")
    print(f"  CLASS: {course} - SECTION {section} (Batch {year})")
    print("="*55)
    
    # Table Column Headers with specific spacing/padding
    # Left-aligned USN (15 spaces), Name (25 spaces), Status (10 spaces)
    print(f"{'USN / ID':<15} | {'Student Name':<25} | {'Status':<10}")
    print("-"*55)
    
    # Loop and print each student row
    for record in sheet["records"]:
        usn = record["student_id"]
        name = record["name"]
        status = record["status"]
        
        # Add visual markers to make skimming the terminal easier
        status_marker = f"✅ {status}" if status == "Present" else f"❌ {status}"
        
        print(f"{usn:<15} | {name:<25} | {status_marker:<10}")
        
    print("="*55)
    print(f"💡 Ready to serve data to web frontend layer.")

if __name__ == "__main__":
    display_daily_attendance_table()
