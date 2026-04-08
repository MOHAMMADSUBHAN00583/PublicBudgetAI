import pandas as pd
from sklearn.cluster import KMeans
import joblib

# Example synthetic dataset for scarcity detection
df = pd.DataFrame({
    'education_score': [55, 60, 45, 30, 25, 65, 70, 85, 20, 15],
    'health_score': [58, 65, 48, 28, 20, 68, 75, 90, 18, 12],
    'infra_score': [60, 68, 50, 25, 22, 70, 80, 95, 19, 10]
})

# Train KMeans with 3 clusters: 0 (High), 1 (Medium), 2 (Low) Scarcity
kmeans = KMeans(n_clusters=3, random_state=42)
kmeans.fit(df)

# Save the model
joblib.dump(kmeans, 'backend/models/scarcity_model.pkl')
print("✅ Scarcity detection model trained and saved.")
