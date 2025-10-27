const API_URL = "http://127.0.0.1:5000/api";

export async function generatePrompt(formData) {
  const res = await fetch(`${API_URL}/generate`, {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function getPrompts() {
  const res = await fetch(`${API_URL}/prompts`);
  return res.json();
}

export async function suggestPrompt(seed) {
  const res = await fetch(`${API_URL}/suggest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seed }),
  });
  return res.json();
}