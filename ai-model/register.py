import cv2
import os
import sys
from ultralytics import YOLO

# -------------------------------
# Import Your Database Manager
# -------------------------------
# Add the parent directory to the path so python can locate the backend folder
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from backend.database_manager import AttendanceDBManager

# Initialize your database manager
db_manager = AttendanceDBManager()

# -------------------------------
# Student Information
# -------------------------------
student_name = input("Enter Student Name: ").strip()
usn = input("Enter USN: ").strip().upper()
department = input("Enter Department: ").strip()
semester = int(input("Enter Semester: "))
section = input("Enter Section: ").strip().upper()

# Map Semester to an approximate Admission Year for your sorting logic
# (Example: If current year is 2026, Semester 1 & 2 -> 2026, Sem 3 & 4 -> 2025, etc.)
import datetime
current_year = datetime.date.today().year
admission_year = current_year - ((semester - 1) // 2)

# -------------------------------
# Save Student Directly to MongoDB
# -------------------------------
save_dir = os.path.join("dataset", usn)

db_result = db_manager.register_student(
    student_id=usn,
    name=student_name,
    admission_year=admission_year,
    course=department,
    section=section,
    face_encoding_path=save_dir
)

if db_result is None:
    print("❌ Aborting registration due to database error (e.g. Duplicate USN).")
    exit()

print("✅ Student information saved successfully to MongoDB.")

# -------------------------------
# Load YOLO
# -------------------------------
model = YOLO("yolo11n.pt")

os.makedirs(save_dir, exist_ok=True)

# -------------------------------
# Start Camera
# -------------------------------
cap = cv2.VideoCapture(0)
cv2.namedWindow("Registration", cv2.WINDOW_NORMAL)
cv2.resizeWindow("Registration", 1000, 700)

poses = ["LOOK CENTER", "LOOK LEFT", "LOOK RIGHT", "LOOK UP", "LOOK DOWN"]
current_pose = 0
count = 0
images_per_pose = 5

while True:
    ret, frame = cap.read()
    if not ret:
        print("Could not read camera.")
        break

    if current_pose >= len(poses):
        break

    cv2.putText(frame, f"Student: {student_name}", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
    cv2.putText(frame, f"USN: {usn}", (20, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
    cv2.putText(frame, f"INFO: Sem {semester} -> Year {admission_year}", (20, 95), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 1)
    cv2.putText(frame, f"Pose: {poses[current_pose]}", (20, 130), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 255), 2)

    results = model(frame, verbose=False)
    boxes = results[0].boxes

    # Only one person should register at a time
    if len(boxes) == 1:
        box = boxes[0]
        conf = float(box.conf[0])

        if conf > 0.80:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            x1, y1 = max(0, x1), max(0, y1)
            x2 = min(frame.shape[1], x2)
            y2 = min(frame.shape[0], y2)

            face = frame[y1:y2, x1:x2]

            if face.size != 0:
                h, w = face.shape[:2]
                if h > 120 and w > 120:
                    if count < (current_pose + 1) * images_per_pose:
                        filename = os.path.join(save_dir, f"{count}.jpg")
                        cv2.imwrite(filename, face)
                        print(f"Saved: {filename}")
                        count += 1
                        cv2.waitKey(500)

                    if count >= (current_pose + 1) * images_per_pose:
                        current_pose += 1

                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                    cv2.putText(frame, f"Captured: {count}/25", (20, 170), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

    cv2.imshow("Registration", frame)
    key = cv2.waitKey(1) & 0xFF
    if key == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()

if current_pose >= len(poses):
    print(f"Registration completed for {student_name} ({usn})")
else:
    print("Registration cancelled.")
