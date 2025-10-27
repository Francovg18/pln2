from datetime import datetime
from database import db

class Prompt(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    seed_text = db.Column(db.Text, nullable=False)
    generated_text = db.Column(db.Text, nullable=False)
    image_path = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def serialize(self):
        return {
            "id": self.id,
            "seed_text": self.seed_text,
            "generated_text": self.generated_text,
            "image_path": self.image_path,
            "created_at": self.created_at.isoformat()
        }
