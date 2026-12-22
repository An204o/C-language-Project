import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import Chat from "./pages/Chat";
import Landing from "./pages/Landing";
import Memory from "./pages/Memory";

function useTheme() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") && matchMedia("(prefers-color-scheme: dark)").matches),
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, () => setDark((d) => !d)] as const;
}

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded px-2 py-1 text-sm ${isActive ? "font-semibold text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-300"}`;

export default function App() {
  const [dark, toggle] = useTheme();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">Skip to content</a>
      <header className="border-b border-slate-200 dark:border-slate-800">
        <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center gap-3 p-4">
          <NavLink to="/" className="mr-auto text-lg font-bold">Reflex</NavLink>
          <NavLink to="/chat" className={link}>Chat</NavLink>
          <NavLink to="/memory" className={link}>Memory</NavLink>
          <button onClick={toggle} aria-pressed={dark} className="rounded border px-2 py-1 text-sm dark:border-slate-700">
            {dark ? "Light" : "Dark"} mode
          </button>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-5xl p-4">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/memory" element={<Memory />} />
        </Routes>
      </main>
    </>
  );
}
