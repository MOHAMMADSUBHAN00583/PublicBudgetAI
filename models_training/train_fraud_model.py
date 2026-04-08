import pandas as pd
from sklearn.ensemble import IsolationForest
import joblib

# Example synthetic dataset for recruitment checks
df = pd.DataFrame({
    'exam_score': [95, 88, 76, 35, 80, 82, 90, 33, 96, 89],
    'experience_years': [5, 4, 3, 1, 4, 3, 5, 0, 6, 4],
    'document_verification_score': [85, 80, 75, 30, 78, 76, 88, 28, 90, 82]
})

# Train Isolation Forest
model = IsolationForest(contamination=0.2, random_state=42)
model.fit(df)

# Save to backend/models
joblib.dump(model, 'backend/models/fraud_model.pkl')
print("✅ Fraud detection model trained and saved.")
