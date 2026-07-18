import datetime
from pymongo import MongoClient, errors

class AttendanceDBManager:
    def __init__(self, uri="mongodb://localhost:27017/", db_name="CollegeAttendanceDB"):
        """Initializes the MongoDB client and connects to the specified database."""
        try:
            self.client = MongoClient(uri)
            self.db = self.client[db_name]
            
            # Collections
            self.students_col = self.db["students"]
            self.attendance_col = self.db["attendance"]
            
            # Create indexes to prevent duplicate student IDs and optimize class queries
            self.students_col.create_index("student_id", unique=True)
            self.students_col.create_index([("admission_year", 1), ("course", 1), ("section", 1)])
            
            print(f"✅ Successfully connected to MongoDB database: '{db_name}'")
        except errors.ConnectionFailure as e:
            print(f"❌ Failed to connect to MongoDB: {e}")

    def register_student(self, student_id, name, admission_year, course, section, face_encoding_path=None):
        """
        Step 1: Automatically stores a new student record.
        Structured so they can easily be filtered/sorted by Year, Course, and Section.
        """
        student_document = {
            "student_id": student_id,
            "name": name,
            "admission_year": int(admission_year),  # e.g., 2026
            "course": course.upper(),               # e.g., "CSE"
            "section": section.upper(),             # e.g., "A"
            "registered_at": datetime.datetime.now(),
            "face_encoding_path": face_encoding_path # Path to where teammate saves the facial features
        }
        
        try:
            result = self.students_col.insert_one(student_document)
            print(f"✅ Student {name} ({student_id}) registered successfully in {admission_year} - {course} Sec {section}!")
            return result.inserted_id
        except errors.DuplicateKeyError:
            print(f"⚠️ Registration Failed: Student ID '{student_id}' already exists in the database.")
            return None

    def initialize_daily_attendance_sheet(self, admission_year, course, section, date_str=None):
        """
        Step 2: Creates a clean sheet for a specific day/class.
        Fetches all students belonging to that specific year+course+section,
        and marks them all 'Absent' by default, ready to be flipped to 'Present'.
        """
        if date_str is None:
            date_str = datetime.date.today().isoformat() # Format: YYYY-MM-DD
            
        # Check if an attendance sheet already exists for this section today
        existing_sheet = self.attendance_col.find_one({
            "date": date_str,
            "admission_year": int(admission_year),
            "course": course.upper(),
            "section": section.upper()
        })
        
        if existing_sheet:
            print(f"ℹ️ Attendance sheet already exists for {course}-{section} on {date_str}.")
            return existing_sheet["_id"]

        # Fetch all students matching this specific class section
        query = {
            "admission_year": int(admission_year),
            "course": course.upper(),
            "section": section.upper()
        }
        students_in_class = list(self.students_col.find(query))
        
        if not students_in_class:
            print(f"⚠️ Cannot create sheet. No students found registered in {admission_year} {course}-{section}.")
            return None

        # Build the initial list where everyone starts as Absent
        records_list = []
        for student in students_in_class:
            records_list.append({
                "student_id": student["student_id"],
                "name": student["name"],
                "status": "Absent",
                "timestamp_marked": None
            })

        attendance_sheet = {
            "date": date_str,
            "admission_year": int(admission_year),
            "course": course.upper(),
            "section": section.upper(),
            "last_updated": datetime.datetime.now(),
            "records": records_list
        }

        result = self.attendance_col.insert_one(attendance_sheet)
        print(f"📝 Initialized empty attendance sheet for {course}-{section} on {date_str}.")
        return result.inserted_id

    def mark_student_present(self, student_id, date_str=None):
        """
        Step 3: Triggered when your teammate's model detects a blink + matches a face.
        Finds today's sheet for that student's specific class and updates their status to 'Present'.
        """
        if date_str is None:
            date_str = datetime.date.today().isoformat()

        # Find which class/section this student belongs to
        student_info = self.students_col.find_one({"student_id": student_id})
        if not student_info:
            print(f"❌ Error: Detected Student ID '{student_id}' is not registered in the system.")
            return False

        # Target the correct record inside the array in the attendance collection
        query = {
            "date": date_str,
            "admission_year": student_info["admission_year"],
            "course": student_info["course"],
            "section": student_info["section"],
            "records.student_id": student_id
        }

        # Update operation to swap 'Absent' to 'Present' and log the exact time
        update = {
            "$set": {
                "records.$.status": "Present",
                "records.$.timestamp_marked": datetime.datetime.now().strftime("%H:%M:%S"),
                "last_updated": datetime.datetime.now()
            }
        }

        result = self.attendance_col.update_one(query, update)
        if result.modified_count > 0:
            print(f"🎯 Verified: {student_info['name']} ({student_id}) marked PRESENT at {datetime.datetime.now().strftime('%H:%M:%S')}.")
            return True
        else:
            print(f"⚠️ Could not update. Is the attendance sheet initialized for {student_info['course']}-{student_info['section']} today?")
            return False


# --- Quick Execution Test ---
if __name__ == "__main__":
    # This block executes if you run this file directly to test your DB work
    db_manager = AttendanceDBManager()
    
    print("\n--- Testing Student Registration ---")
    db_manager.register_student("2026CSE001", "Alice Smith", 2026, "CSE", "A")
    db_manager.register_student("2026CSE002", "Bob Jones", 2026, "CSE", "A")
    
    print("\n--- Testing Daily Attendance Initialization ---")
    # Call this at the start of a lecture or start of the day
    db_manager.initialize_daily_attendance_sheet(2026, "CSE", "A")
    
    print("\n--- Testing Real-Time Face Match Marking ---")
    # Simulate your teammate's code successfully recognizing Alice
    db_manager.mark_student_present("2026CSE001")
