import React, { useState, useEffect, useRef } from "react";
import { generatePrompt, suggestPrompt } from "../api/promptApi";

const PromptForm = ({ onGenerated }) => {
  const [seed, setSeed] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setSeed(value);

    if (typingTimeout) clearTimeout(typingTimeout);

    setTypingTimeout(
      setTimeout(async () => {
        if (value.trim().length > 3) {
          try {
            const result = await suggestPrompt(value);
            setSuggestions(result.suggestions || []);
            setShowSuggestions(true); // Mostrar sugerencias solo cuando hay resultados
          } catch (err) {
            console.error("Error al obtener sugerencias:", err);
            setSuggestions([]);
            setShowSuggestions(false);
          }
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      }, 400)
    );
  };

  const handleSelectSuggestion = (s) => {
    setSeed(s);
    setShowSuggestions(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("seed", seed);
    if (image) formData.append("image", image);

    const result = await generatePrompt(formData);
    onGenerated(result);
    setSeed("");
    setImage(null);
    setSuggestions([]);
    setShowSuggestions(false);
    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 max-w-xl mx-auto p-6 bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl border border-gray-100"
      ref={wrapperRef}
    >
      <div className="relative">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Escribe tu semilla..."
            value={seed}
            onChange={handleChange}
            className="flex-1 border border-gray-300 p-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-300 focus:border-green-400 transition-all duration-300 placeholder-gray-400"
          />
          {suggestions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="text-green-600 font-bold px-2 py-1 bg-green-100 rounded-xl hover:bg-green-200 transition"
            >
              {showSuggestions ? "▲" : "▼"}
            </button>
          )}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute z-20 w-full bg-white border border-gray-200 rounded-2xl mt-2 max-h-40 overflow-y-auto shadow-lg">
            
            {suggestions.map((s, idx) => (
              <li
                key={idx}
                className="p-3 hover:bg-green-100 cursor-pointer transition-colors duration-200"
                onClick={() => handleSelectSuggestion(s)}
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <label className="font-semibold text-gray-700">Imagen opcional:</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="border border-gray-300 p-3 rounded-2xl hover:border-green-400 transition-all duration-300 cursor-pointer"
        />
        {image && (
          <img
            src={URL.createObjectURL(image)}
            alt="Preview"
            className="mt-3 rounded-2xl max-h-52 object-contain shadow-md"
          />
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-2xl hover:from-green-600 hover:to-green-700 shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Generando..." : "Generar"}
      </button>
    </form>
  );
};

export default PromptForm;
