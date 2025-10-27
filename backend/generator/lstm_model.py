import numpy as np
import tensorflow as tf
import pickle
from tensorflow.keras.preprocessing.sequence import pad_sequences
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

# Cargar modelo y tokenizer
model = tf.keras.models.load_model(BASE_DIR / "lstm_prompts_final.keras")
with open(BASE_DIR / "tokenizer_prompts.pkl", "rb") as f:
    tokenizer = pickle.load(f)

maxlen = model.input_shape[1]

def generate_text(seed_text, max_new_tokens=30, temperature=1.3, top_k=40, repetition_penalty=1.1):
    tokens = tokenizer.texts_to_sequences([seed_text])[0]
    out = tokens[:]
    seen = {}

    for _ in range(max_new_tokens):
        ctx = pad_sequences([out[-maxlen:]], maxlen=maxlen, padding='pre', truncating='pre')
        probs = model.predict(ctx, verbose=0)[0]

        for t, count in seen.items():
            if count > 0:
                probs[t] /= (repetition_penalty ** count)

        logits = np.log(np.maximum(probs, 1e-9)) / max(temperature, 1e-6)

        if top_k:
            idx = np.argpartition(-logits, top_k)[:top_k]
            mask = np.full_like(logits, -np.inf, dtype=float)
            mask[idx] = logits[idx]
            logits = mask

        p = np.exp(logits - np.max(logits))
        p = p / np.sum(p)

        next_id = np.random.choice(len(p), p=p)
        out.append(next_id)
        seen[next_id] = seen.get(next_id, 0) + 1

    return " ".join(tokenizer.sequences_to_texts([out])[0].split())
