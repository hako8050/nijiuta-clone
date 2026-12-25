import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { DataProvider, useData } from "./context/DataContext";
import { NavBar } from "./components/NavBar";
import { NewPage } from "./pages/NewPage";
import { WeeklyPage } from "./pages/WeeklyPage";
import { LiversPage } from "./pages/LiversPage";
import "./App.css";

function Footer() {
  const { generatedAt } = useData();
  return (
    <footer className="app-footer">
      <p>これはファンが作った非公式サイトです。動画の著作権は各配信者・にじさんじに帰属します。</p>
      {generatedAt && (
        <p className="data-updated">データ更新: {new Date(generatedAt).toLocaleString("ja-JP")}</p>
      )}
    </footer>
  );
}

export default function App() {
  return (
    <DataProvider>
      <HashRouter>
        <div className="app">
          <NavBar />
          <main className="app-main">
            <Routes>
              <Route path="/"        element={<Navigate to="/new" replace />} />
              <Route path="/new"     element={<NewPage />} />
              <Route path="/weekly"  element={<WeeklyPage />} />
              <Route path="/livers"  element={<LiversPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </DataProvider>
  );
}
