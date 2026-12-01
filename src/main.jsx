import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { applyAccent, savedAccent } from "./ui/theme/accents";

// Apply the saved accent before the first paint, so there's no flash of pink.
applyAccent(savedAccent());

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
