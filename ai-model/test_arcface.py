from insightface.app import FaceAnalysis

app = FaceAnalysis()
app.prepare(ctx_id=-1)

print("ArcFace Ready")