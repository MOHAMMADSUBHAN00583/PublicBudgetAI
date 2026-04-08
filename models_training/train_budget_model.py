import pandas as pd
from sklearn.model_selection import train_test_split
from xgboost import XGBRegressor
import joblib

# Load the dataset
df = pd.read_csv('backend/data/cleaned_budget_data.csv')
X = df.drop(columns=['target_budget'])
y = df['target_budget']

# Split the dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train the model
model = XGBRegressor()
model.fit(X_train, y_train)

# Save the model
joblib.dump(model, 'backend/models/budget_model.pkl')
print("✅ Model trained and saved successfully.")
