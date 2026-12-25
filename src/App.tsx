import { useRoutes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { routes } from "./routes";

/** No router here: main.tsx adds BrowserRouter, entry-server.tsx adds StaticRouter. */
export default function App() {
  const element = useRoutes(routes);
  return (
    <ThemeProvider>
      {element}
      <Toaster />
    </ThemeProvider>
  );
}
