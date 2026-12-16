
from flask import Flask, render_template, request, jsonify

from scoring import (
    score_business,
    get_lead_priority,
    get_lead_assessment
)

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/score", methods=["POST"])
def calculate_score():
    data = request.get_json(silent=True) or {}

    # Missing information is accepted and treated as unavailable.
    geography = data.get("geography_matched", False)

    if not isinstance(geography, bool):
        geography = False

    record = {
        "business_name": str(data.get("business_name") or "").strip()
            or "Unnamed Business",

        "industry_text": str(data.get("industry_text") or "").strip(),

        "product_service": str(data.get("product_service") or "")
            .strip().lower(),

        "geography_matched": geography,

        "contact": str(data.get("contact") or "").strip()
    }

    if record["product_service"] not in ("product", "service","both",""):
        record["product_service"] = ""

    try:
        result = score_business(record)

        result["lead_assessment"] = get_lead_assessment(result["score"])
        result["lead_priority"] = get_lead_priority(result["score"])
        result["location"] = str(data.get("location") or "").strip()

        return jsonify(result)

    except Exception:
        app.logger.exception("Business scoring failed")
        return jsonify({
            "error": "An internal scoring error occurred."
        }), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
