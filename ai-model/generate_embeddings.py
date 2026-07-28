import os
import sys
import cv2
import numpy as np
from insightface.app import FaceAnalysis

# --------------------------------
# Initialize InsightFace / ArcFace
# --------------------------------

app = FaceAnalysis()
app.prepare(ctx_id=-1)

# --------------------------------
# Folder paths
# --------------------------------

DATASET_DIR = "dataset"
EMBEDDING_DIR = "embeddings"

os.makedirs(EMBEDDING_DIR, exist_ok=True)

# --------------------------------
# Get Student USN
# --------------------------------

if len(sys.argv) < 2:
    print("Usage: python generate_embeddings.py <USN>")
    exit()

student_id = sys.argv[1].strip().upper()

student_folder = os.path.join(DATASET_DIR, student_id)

if not os.path.isdir(student_folder):
    print(f"Student folder not found: {student_id}")
    exit()

# --------------------------------
# Embedding file
# --------------------------------

save_path = os.path.join(
    EMBEDDING_DIR,
    f"{student_id}.npy"
)

if os.path.exists(save_path):
    print(f"Embedding already exists for {student_id}")
    exit()

print(f"\nProcessing student: {student_id}")

embeddings = []

# --------------------------------
# Process Images
# --------------------------------

for image_name in os.listdir(student_folder):

    if not image_name.lower().endswith((".jpg", ".jpeg", ".png")):
        continue

    image_path = os.path.join(student_folder, image_name)

    img = cv2.imread(image_path)

    if img is None:
        print(f"Could not read {image_name}")
        continue

    faces = app.get(img)

    if len(faces) == 0:
        print(f"No face detected in {image_name}")
        continue

    embeddings.append(faces[0].embedding)

# --------------------------------
# Validate
# --------------------------------

if len(embeddings) == 0:
    print(f"No valid faces found for {student_id}")
    exit()

# --------------------------------
# Mean Embedding
# --------------------------------

mean_embedding = np.mean(embeddings, axis=0)

norm = np.linalg.norm(mean_embedding)

if norm > 0:
    mean_embedding = mean_embedding / norm

# --------------------------------
# Save
# --------------------------------

np.save(save_path, mean_embedding)

print(f"Generated embedding using {len(embeddings)} images")
print(f"Saved: {save_path}")

print(f"\nEmbedding generation completed for {student_id}")