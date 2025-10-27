import React, { useEffect, useState } from "react";
import { getPrompts } from "../api/promptApi";

const PromptList = ({ refresh }) => {
  const [prompts, setPrompts] = useState([]);

  useEffect(() => {
    getPrompts().then(setPrompts);
  }, [refresh]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Texto copiado al portapapeles!");
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const diff = (new Date() - date) / 1000; // segundos
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 grid gap-6 md:grid-cols-2">
      {prompts.map((p) => (
        <div
          key={p.id}
          className="group p-5 bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100"
        >
          <p className="text-sm text-gray-400 mb-1">{formatDate(p.created_at)}</p>

          <p className="font-semibold text-gray-800">
            <span className="text-green-600">Semilla:</span> {p.seed_text}
          </p>

          <div className="mt-2 relative">
            <p className="text-gray-700">{p.generated_text}</p>
            <button
              onClick={() => copyToClipboard(p.generated_text)}
              className="absolute top-0 right-0 text-green-600 hover:text-green-800 text-sm"
              title="Copiar"
            >
              📋
            </button>
          </div>

          {p.image_path && (
            <div className="mt-4 overflow-hidden rounded-xl cursor-pointer group-hover:scale-105 transition-transform duration-300">
              <img
                src={`http://127.0.0.1:5000${p.image_path}`}
                alt="Generated"
                className="w-full object-cover max-h-64"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default PromptList;
