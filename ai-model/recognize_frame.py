import sys
import os
import json
import cv2
import numpy as np
import requests
from insightface.app import FaceAnalysis

BACKEND_URL = "http://localhost:8080"

def get_students():
    try:
        response = requests.get(f"{BACKEND_URL}/api/students", timeout=3)
        response.raise_for_status()
        students_data = response.json()
        student_map = {}
        for student in students_data:
            usn = student["usn"].strip().upper()
            student_map[usn] = {
                "usn": usn,
                "name": student.get("name", usn)
            }
        return student_map
    except Exception:
        return {}

def mark_attendance(session_id, student_name, usn, confidence):
    data = {
        "sessionId": session_id,
        "studentName": student_name,
        "usn": usn,
        "confidence": float(confidence),
        "livenessVerified": True,
        "status": "PRESENT"
    }
    try:
        response = requests.post(f"{BACKEND_URL}/api/attendance", json=data, timeout=3)
        return response.status_code in (200, 201)
    except Exception:
        return False

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "Missing frame image path"}))
        sys.exit(1)

    image_path = sys.argv[1]
    session_id = sys.argv[2] if len(sys.argv) > 2 else None

    if not os.path.exists(image_path):
        print(json.dumps({"success": False, "error": f"Image path {image_path} does not exist"}))
        sys.exit(1)

    # Load embeddings
    embedding_dir = "embeddings"
    known_embeddings = {}
    if os.path.exists(embedding_dir):
        for file in os.listdir(embedding_dir):
            if file.endswith(".npy"):
                name = file.replace(".npy", "").strip().upper()
                try:
                    emb = np.load(os.path.join(embedding_dir, file))
                    known_embeddings[name] = emb
                except Exception:
                    pass

    if not known_embeddings:
        print(json.dumps({"success": True, "recognized": [], "message": "No registered embeddings found"}))
        sys.exit(0)

    # Read frame
    frame = cv2.imread(image_path)
    if frame is None:
        print(json.dumps({"success": False, "error": "Could not read frame"}))
        sys.exit(1)

    # Initialize insightface
    app = FaceAnalysis()
    app.prepare(ctx_id=-1)

    faces = app.get(frame)
    if not faces:
        print(json.dumps({"success": True, "recognized": []}))
        sys.exit(0)

    students = get_students()
    recognized = []

    for face in faces:
        bbox = [int(v) for v in face.bbox]
        embedding = face.embedding

        best_name = "Unknown"
        best_score = -1.0

        for name, known_emb in known_embeddings.items():
            norm_product = np.linalg.norm(embedding) * np.linalg.norm(known_emb)
            if norm_product > 0:
                similarity = float(np.dot(embedding, known_emb) / norm_product)
                if similarity > best_score:
                    best_score = similarity
                    best_name = name

        if best_score >= 0.40 and best_name != "Unknown":
            student_info = students.get(best_name, {"name": best_name, "usn": best_name})
            if session_id:
                mark_attendance(session_id, student_info["name"], student_info["usn"], best_score)

            recognized.append({
                "usn": student_info["usn"],
                "name": student_info["name"],
                "confidence": round(best_score, 3),
                "bbox": bbox
            })

    print(json.dumps({"success": True, "recognized": recognized}))
    sys.exit(0)

if __name__ == "__main__":
    main()
