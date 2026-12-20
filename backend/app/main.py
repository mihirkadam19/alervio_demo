from pathlib import Path

from dotenv import load_dotenv

# Load API keys from the repo-root .env (shared with the Next.js app) before
# importing modules that read them.
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
import spacy
import re

from .chatbot import router as chat_router
from .chatbot.logging_utils import setup_logging

setup_logging()

# -------------------- FASTAPI APP SETUP --------------------
app = FastAPI(
    title="Alervio NLP Backend",
    description="Analyzes menu text and detects allergens using NLP",
    version="1.2.0",
)

# Allow frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)

# -------------------- LOAD MODELS --------------------
nlp = spacy.load("en_core_web_sm")
classifier = pipeline("zero-shot-classification", model="valhalla/distilbart-mnli-12-1")

# -------------------- CONSTANTS --------------------
ALLERGENS = [
    "meat", "dairy", "milk", "egg", "peanut", "soy", "soy sauce",
    "gluten", "sesame", "shellfish", "fish", "chicken", "beef",
    "pork", "butter", "cheese", "yogurt", "wheat"
]

NEGATIONS = [
    "no ", "without ", "free", "eggless", "non-dairy", "dairy-free",
    "gluten-free", "soy-free", "vegan", "plant-based"
]

# -------------------- FOOD → ALLERGEN MAPPING --------------------
FOOD_ALLERGEN_MAP = {
    "salmon": ["fish"],
    "steak": ["meat"],
    "chicken": ["meat"],
    "parmesan": ["dairy"],
    "cheese": ["dairy"],
    "cheeseburger": ["dairy", "meat"],
    "bacon": ["meat"],
    "beef": ["meat"],
    "pork": ["meat"],
    "egg": ["egg"],
    "pesto": ["peanut"],
    "mayo": ["egg"],
    "butter": ["dairy"],
    "cream": ["dairy"],
    "milk": ["dairy"],
    "yogurt": ["dairy"],
    "shrimp": ["shellfish"],
    "crab": ["shellfish"],
    "lobster": ["shellfish"],
    "fish": ["fish"],
    "cake": ["egg", "dairy"]
}

# -------------------- SCHEMA --------------------
class MenuText(BaseModel):
    text: str

# -------------------- HELPERS --------------------
def has_negation(text: str) -> bool:
    text = text.lower()
    return any(neg in text for neg in NEGATIONS)

def detect_food_allergens(line: str):
    found = []
    lower = line.lower()
    for food, allergens in FOOD_ALLERGEN_MAP.items():
        if food in lower:
            found.extend(allergens)
    return list(set(found))

def is_section_header(line: str) -> bool:
    clean = line.strip()
    if clean.isupper() and len(clean.split()) <= 4:
        return True
    if len(clean.split()) == 1 and len(clean) <= 12:
        return True
    if clean.endswith(":"):
        return True
    if "-" in clean and len(clean.split()) <= 4:
        return True
    return False

def is_price_only(line: str) -> bool:
    """Return True if line is just a number/price."""
    clean = line.strip().lower()
    return bool(re.match(r"^\$?\s*\d+(\.\d{1,2})?\s*$", clean))

# -------------------- MAIN ENDPOINT --------------------
@app.post("/analyze")
def analyze_text(payload: MenuText):
    lines = [line.strip() for line in payload.text.split("\n") if line.strip()]
    results = []

    for line in lines:
        if is_section_header(line) or is_price_only(line):
            continue  # skip only real headers or standalone prices

        lower = line.lower()
        detected = detect_food_allergens(line)

        # ---------- RULE-BASED ----------
        for allergen in ALLERGENS:
            if re.search(rf"\b{re.escape(allergen)}\b", lower):
                if not has_negation(lower):
                    detected.append(allergen)

        # Vegan / plant-based filtering
        if "vegan" in lower or "plant-based" in lower:
            detected = [a for a in detected if a not in ["meat", "dairy", "egg", "fish", "pork", "beef"]]

        # ---------- SEMANTIC LAYER ----------
        if not detected:
            labels = [
                "contains dairy", "contains nuts", "contains gluten",
                "contains egg", "contains soy", "contains meat",
                "contains seafood", "contains sesame"
            ]
            result = classifier(line, labels)
            for lbl, score in zip(result["labels"], result["scores"]):
                if score > 0.75:
                    if "dairy" in lbl: detected.append("dairy")
                    if "nuts" in lbl: detected.append("peanut")
                    if "gluten" in lbl: detected.append("gluten")
                    if "egg" in lbl: detected.append("egg")
                    if "soy" in lbl: detected.append("soy")
                    if "meat" in lbl: detected.append("meat")
                    if "seafood" in lbl: detected.append("fish")
                    if "sesame" in lbl: detected.append("sesame")

        if detected:
            results.append({"item": line, "allergens": list(set(detected))})

    return {"rows": results}

@app.get("/")
def root():
    return {"message": "Alervio NLP backend is running 🚀"}
