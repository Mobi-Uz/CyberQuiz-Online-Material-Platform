
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import "./index.css"
import "./theme.css"
import { ThemeProvider } from "./lib/theme"
import { LangProvider } from "./lib/i18n"
import App from "./App"

createRoot(document.getElementById("root")!).render(
    <ThemeProvider>
      <LangProvider>
        <BrowserRouter basename="/cyberquiz">
          <App />
        </BrowserRouter>
      </LangProvider>
    </ThemeProvider>
)