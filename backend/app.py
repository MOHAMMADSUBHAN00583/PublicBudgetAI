from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required
from passlib.hash import pbkdf2_sha256
from datetime import timedelta
import pandas as pd
import numpy as np

# ------------------- App Initialization -------------------
app = Flask(__name__)
CORS(app)

# ------------------- Configurations -------------------
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///nationwise.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = "change-this-secret-key"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)

db = SQLAlchemy(app)
jwt = JWTManager(app)

# ------------------- Database Models -------------------

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(10), nullable=False)

    def set_password(self, password):
        self.password = pbkdf2_sha256.hash(password)

    def check_password(self, password):
        return pbkdf2_sha256.verify(password, self.password)

with app.app_context():
    db.create_all()

# ------------------- STATE MASTER DATA -------------------

# ------------------- STATE MASTER DATA (ALL INDIA) -------------------

STATE_PROFILES = {
    # States
    "Andhra Pradesh": {"population": 54000000},
    "Arunachal Pradesh": {"population": 1500000},
    "Assam": {"population": 36000000},
    "Bihar": {"population": 128000000},
    "Chhattisgarh": {"population": 32000000},
    "Goa": {"population": 1600000},
    "Gujarat": {"population": 70000000},
    "Haryana": {"population": 29000000},
    "Himachal Pradesh": {"population": 7500000},
    "Jharkhand": {"population": 40000000},
    "Karnataka": {"population": 68000000},
    "Kerala": {"population": 36000000},
    "Madhya Pradesh": {"population": 86000000},
    "Maharashtra": {"population": 124000000},
    "Manipur": {"population": 3100000},
    "Meghalaya": {"population": 3300000},
    "Mizoram": {"population": 1200000},
    "Nagaland": {"population": 2200000},
    "Odisha": {"population": 46000000},
    "Punjab": {"population": 31000000},
    "Rajasthan": {"population": 81000000},
    "Sikkim": {"population": 650000},
    "Tamil Nadu": {"population": 78000000},
    "Telangana": {"population": 38000000},
    "Tripura": {"population": 4000000},
    "Uttar Pradesh": {"population": 230000000},
    "Uttarakhand": {"population": 11000000},
    "West Bengal": {"population": 100000000},

    # Union Territories
    "Andaman and Nicobar Islands": {"population": 400000},
    "Chandigarh": {"population": 1200000},
    "Dadra and Nagar Haveli and Daman and Diu": {"population": 600000},
    "Delhi": {"population": 33000000},
    "Jammu and Kashmir": {"population": 14000000},
    "Ladakh": {"population": 300000},
    "Lakshadweep": {"population": 70000},
    "Puducherry": {"population": 1500000}
}


# ------------------- Auth Routes -------------------

@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data.get("username") or not data.get("password"):
        return jsonify({"error": "Missing username or password"}), 400
    if User.query.filter_by(username=data["username"]).first():
        return jsonify({"error": "User already exists"}), 400

    user = User(username=data["username"], role=data.get("role", "viewer"))
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return jsonify({"msg": "User registered successfully"}), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get("username")).first()
    if not user or not user.check_password(data.get("password")):
        return jsonify({"error": "Invalid credentials"}), 401

    token = create_access_token(identity={"username": user.username, "role": user.role})
    return jsonify({"access_token": token, "role": user.role})

# ------------------- Helpers -------------------

def normalize_sector(s):
    if pd.isna(s):
        return "Others"
    s = str(s).lower().strip()
    if "defence" in s or "defense" in s: return "Defence"
    if "interest" in s: return "Interest"
    if "subsidy" in s: return "Subsidy"
    if "transport" in s: return "Transport"
    if "pension" in s: return "Pension"
    if "telecom" in s or "it" in s: return "IT And Telecom"
    if "agriculture" in s: return "Agriculture"
    if "rural" in s: return "Rural Development"
    if "education" in s: return "Education"
    if "health" in s: return "Health"
    if "energy" in s: return "Energy"
    if "social" in s or "welfare" in s: return "Social Welfare"
    if "infrastructure" in s: return "Infrastructure"
    return "Others"


def safe(obj):
    if isinstance(obj, dict):
        return {k: safe(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [safe(i) for i in obj]
    if isinstance(obj, (np.int64, np.int32)):
        return int(obj)
    if isinstance(obj, (np.float64, np.float32)):
        return float(obj)
    return obj

# ------------------- Budget Allocation (UNCHANGED) -------------------

@app.route("/upload-budget-excel", methods=["POST"])
@jwt_required()
def upload_budget_excel():
    total_budget_crore = float(request.form.get("total_budget", 0))
    total_budget_rupees = total_budget_crore * 1e7

    df = pd.read_excel(request.files["file"], engine="openpyxl")
    df["Sector"] = df["Sector"].apply(normalize_sector)
    df = df.groupby("Sector", as_index=False).sum()

    OFFICIAL_SECTORS = [
        "Interest","Subsidy","Defence","Transport","Pension",
        "IT And Telecom","Agriculture","Rural Development",
        "Education","Health","Energy","Social Welfare",
        "Infrastructure","Others"
    ]

    for s in OFFICIAL_SECTORS:
        if s not in df["Sector"].values:
            df = pd.concat([df, pd.DataFrame([{
                "Sector": s, "GDP": 0, "Population": 0, "Demand": 0
            }])], ignore_index=True)

    df["priority_score"] = 0.40*df["GDP"] + 0.35*df["Population"] + 0.25*df["Demand"]
    total_priority = df["priority_score"].sum()

    if total_priority == 0:
        df["allocation_ratio"] = 0
        df.loc[df["Sector"] == "Others", "allocation_ratio"] = 1
    else:
        df["allocation_ratio"] = df["priority_score"] / total_priority

    df["Allocated Budget"] = df["allocation_ratio"] * total_budget_rupees
    df["allocation_percentage"] = df["allocation_ratio"] * 100

    top_sector = df.loc[df["Allocated Budget"].idxmax()].to_dict()

    return jsonify({
        "total_budget_rupees": total_budget_rupees,
        "predictions": safe(df.to_dict(orient="records")),
        "top_sector": safe(top_sector)
    })

# =========================================================
# 🏛️ RESOURCE SCARCITY (UPGRADED – PROFESSIONAL)
# =========================================================

@app.route("/resource-scarcity", methods=["POST"])
@jwt_required()
def resource_scarcity():
    data = request.get_json()

    state = data.get("state")
    resource = data.get("resource")
    availability = float(data.get("availability", 0))
    demand = float(data.get("demand", 0))

    if state not in STATE_PROFILES:
        return jsonify({"error": "State data not available"}), 400
    if availability <= 0:
        return jsonify({"error": "Availability must be greater than zero"}), 400

    population = STATE_PROFILES[state]["population"]

    demand_pressure = demand / availability
    per_capita_stress = demand / population

    scarcity_score = (0.65 * demand_pressure + 0.35 * per_capita_stress) * 100

    drivers = []
    if demand_pressure > 1.2:
        drivers.append("Demand exceeds available supply")
    if per_capita_stress > 0.00002:
        drivers.append("High population pressure on resource")
    if not drivers:
        drivers.append("Supply and demand currently balanced")

    if scarcity_score < 40:
        zone = "Normal"
        actions = ["Routine monitoring", "Promote conservation awareness"]
    elif scarcity_score < 65:
        zone = "Watchlist"
        actions = ["Improve efficiency", "Demand-side management"]
    elif scarcity_score < 80:
        zone = "High Risk"
        actions = ["Increase capacity", "Restrict non-essential usage"]
    else:
        zone = "Emergency"
        actions = ["Declare emergency", "Central government intervention"]

    return jsonify({
        "state": state,
        "resource": resource,
        "scarcity_score": round(scarcity_score, 2),
        "risk_zone": zone,
        "key_drivers": drivers,
        "recommended_government_actions": actions
    })

# =========================================================
# 🕵️ FRAUD DETECTION (UNCHANGED)
# =========================================================

@app.route("/recruitment-fraud", methods=["POST"])
@jwt_required()
def recruitment_fraud():
    data = request.get_json()

    applicants = int(data.get("applicants", 0))
    vacancies = int(data.get("vacancies", 1))
    avg_score = float(data.get("avg_score", 0))
    selected = int(data.get("selected", 0))
    department = data.get("department", "General")

    score = 0
    if applicants / vacancies > 150: score += 40
    if avg_score < 40: score += 30
    if selected < vacancies * 0.7: score += 30

    risk = "Low" if score < 40 else "Medium" if score < 70 else "High"

    return jsonify({
        "department": department,
        "fraud_score": score,
        "risk_level": risk
    })

# =========================================================
# 🏛️ SCHEME RECOMMENDATION (UNCHANGED)
# =========================================================

SCHEMES = {
    "Water": {"High":["Jal Jeevan Mission"],"Medium":["Atal Bhujal Yojana"],"Low":["Water Conservation Programs"]},
    "Electricity": {"High":["UDAY Scheme"],"Medium":["Power Reforms"],"Low":["Renewable Incentives"]},
    "Health": {"High":["Ayushman Bharat"],"Medium":["Health Infra Upgrade"],"Low":["Preventive Programs"]},
    "Food": {"High":["NFSM"],"Medium":["Buffer Stock"],"Low":["Nutrition Programs"]}
}

@app.route("/scheme-recommendation", methods=["POST"])
@jwt_required()
def scheme_recommendation():
    data = request.get_json()
    return jsonify({
        "recommended_schemes": SCHEMES.get(data.get("resource"), {}).get(data.get("risk_level"), [])
    })

# ------------------- Health Check -------------------

@app.route("/")
def home():
    return jsonify({"status": "NationWise Backend Running ✅"})

if __name__ == "__main__":
    app.run(debug=True)
