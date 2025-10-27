from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db
from models.prompt_model import Prompt
from generator.lstm_model import generate_text
import os

app = Flask(__name__)
CORS(app)

# Configuración SQLite
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///prompts.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["UPLOAD_FOLDER"] = os.path.join(os.path.dirname(__file__), "static/uploads")

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

db.init_app(app)

with app.app_context():
    db.create_all()

# Rutas
@app.route("/api/generate", methods=["POST"])
def generate():
    seed = request.form.get("seed")
    if not seed:
        return jsonify({"error": "Seed requerida"}), 400

    # Generar texto
    generated = generate_text(seed)

    # Guardar imagen si se envía
    image = request.files.get("image")
    image_path = None
    if image:
        image_filename = f"{seed[:10].replace(' ', '_')}.jpg"
        path = os.path.join(app.config["UPLOAD_FOLDER"], image_filename)
        image.save(path)
        image_path = f"/static/uploads/{image_filename}"

    # Guardar en BD
    prompt = Prompt(seed_text=seed, generated_text=generated, image_path=image_path)
    db.session.add(prompt)
    db.session.commit()

    return jsonify(prompt.serialize())


@app.route("/api/suggest", methods=["POST"])
def suggest():
    data = request.get_json()
    seed = data.get("seed", "").strip()
    if not seed:
        return jsonify({"error": "Seed requerida"}), 400

    # Generar múltiples sugerencias (p. ej. 5)
    suggestions = []
    for _ in range(5):
        s = generate_text(seed, max_new_tokens=10)
        if s not in suggestions:
            suggestions.append(s)

    return jsonify({"suggestions": suggestions})


@app.route("/api/prompts", methods=["GET"])
def get_prompts():
    prompts = Prompt.query.order_by(Prompt.created_at.desc()).all()
    return jsonify([p.serialize() for p in prompts])

if __name__ == "__main__":
    app.run(debug=True)
