import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import NoteEditor from "@/pages/editor/NoteEditor";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/editor/note" replace />} />
        <Route path="/editor/note" element={<NoteEditor />} />
      </Routes>
    </Router>
  );
}
