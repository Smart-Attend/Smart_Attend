import cv2
import os
import requests
from ultralytics import YOLO

BACKEND_URL = "http://localhost:8080"

# -------------------------------
# Student Information
# -------------------------------

student_name = input("Enter Student Name: ").strip()
usn = input("Enter USN: ").strip().upper()
department = input("Enter Department: ").strip()
semester = int(input("Enter Semester: "))
section = input("Enter Section: ").strip().upper()

# -------------------------------
# Save student in Spring Boot
# -------------------------------

student_data = {
    "name": student_name,
    "usn": usn,
    "department": department,
    "semester": semester,
    "section": section,
    "registered": False
}

try:

    response = requests.post(
        f"{BACKEND_URL}/api/students",
        json=student_data,
        timeout=5
    )

    response.raise_for_status()

    print("Student information saved successfully.")

except requests.RequestException as e:

    print("Could not register student:", e)
    exit()


# -------------------------------
# Load YOLO
# -------------------------------

model = YOLO("yolo11n.pt")


# IMPORTANT:
# Store dataset using USN instead of student name

save_dir = os.path.join(
    "dataset",
    usn
)

os.makedirs(
    save_dir,
    exist_ok=True
)


# -------------------------------
# Start Camera
# -------------------------------

cap = cv2.VideoCapture(0)

cv2.namedWindow(
    "Registration",
    cv2.WINDOW_NORMAL
)

cv2.resizeWindow(
    "Registration",
    1000,
    700
)


poses = [
    "LOOK CENTER",
    "LOOK LEFT",
    "LOOK RIGHT",
    "LOOK UP",
    "LOOK DOWN"
]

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


    cv2.putText(
        frame,
        f"Student: {student_name}",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 255, 0),
        2
    )


    cv2.putText(
        frame,
        f"USN: {usn}",
        (20, 70),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 255, 0),
        2
    )


    cv2.putText(
        frame,
        poses[current_pose],
        (20, 110),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 255),
        2
    )


    results = model(
        frame,
        verbose=False
    )

    boxes = results[0].boxes


    # Only one person should register at a time
    if len(boxes) == 1:

        box = boxes[0]

        conf = float(
            box.conf[0]
        )


        if conf > 0.80:

            x1, y1, x2, y2 = map(
                int,
                box.xyxy[0]
            )


            # Safe coordinates
            x1 = max(0, x1)
            y1 = max(0, y1)

            x2 = min(
                frame.shape[1],
                x2
            )

            y2 = min(
                frame.shape[0],
                y2
            )


            face = frame[
                y1:y2,
                x1:x2
            ]


            if face.size != 0:

                h, w = face.shape[:2]


                if h > 120 and w > 120:

                    pose_count = (
                        count
                        - current_pose
                        * images_per_pose
                    )


                    if count < (
                        current_pose + 1
                    ) * images_per_pose:

                        filename = os.path.join(
                            save_dir,
                            f"{count}.jpg"
                        )


                        cv2.imwrite(
                            filename,
                            face
                        )


                        print(
                            f"Saved: {filename}"
                        )


                        count += 1


                        cv2.waitKey(
                            500
                        )


                    if count >= (
                        current_pose + 1
                    ) * images_per_pose:

                        current_pose += 1


                    cv2.rectangle(
                        frame,
                        (x1, y1),
                        (x2, y2),
                        (0, 255, 0),
                        2
                    )


                    cv2.putText(
                        frame,
                        f"Captured: {count}/25",
                        (20, 150),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.8,
                        (0, 255, 0),
                        2
                    )


    cv2.imshow(
        "Registration",
        frame
    )


    key = (
        cv2.waitKey(1)
        & 0xFF
    )


    if key == ord("q"):

        break


cap.release()

cv2.destroyAllWindows()


if current_pose >= len(poses):

    print(
        f"Registration completed for "
        f"{student_name} ({usn})"
    )

else:

    print(
        "Registration cancelled."
    )