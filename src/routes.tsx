import { Navigate, type RouteObject } from "react-router-dom";
import { Layout } from "@/components/site/Layout";
import About from "@/pages/About";
import CaseStudy from "@/pages/CaseStudy";
import Contact from "@/pages/Contact";
import Home from "@/pages/Home";
import Lab from "@/pages/Lab";
import LegacyPostRedirect from "@/pages/LegacyPostRedirect";
import NotFound from "@/pages/NotFound";
import Post from "@/pages/Post";
import Services from "@/pages/Services";
import Work from "@/pages/Work";
import Writing from "@/pages/Writing";

/** One route table for the browser (main.tsx) and for prerendering (entry-server.tsx). */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "services", element: <Services /> },
      { path: "work", element: <Work /> },
      { path: "work/:slug", element: <CaseStudy /> },
      { path: "lab", element: <Lab /> },
      { path: "writing", element: <Writing /> },
      { path: "writing/:slug", element: <Post /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "posts/:id", element: <LegacyPostRedirect /> },
      { path: "projects", element: <Navigate to="/work" replace /> },
      { path: "posts", element: <Navigate to="/writing" replace /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
