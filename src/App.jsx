import React, { useState } from "react";
import PromptForm from "./components/PromptForm";
import PromptList from "./components/PromptList";
import "./App.css";
function App() {
  const [refresh, setRefresh] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-green-700">Generador de Prompts</h1>
      <PromptForm onGenerated={() => setRefresh(!refresh)} />
      <PromptList refresh={refresh} />
    </div>
  );
}

export default App;
