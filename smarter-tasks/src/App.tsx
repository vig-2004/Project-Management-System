// src/App.tsx

import React, { useContext, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import "./App.css";
import router from "./routes";
import { ThemeContext } from "./context/theme";

// To do that, first I'll import the `ProjectsProvider` in the `App` component.

import { ProjectsProvider } from "./context/projects/context";
import { MembersProvider } from "./context/members/context";
import { TranslationProvider } from "./context/translate";

// Then I'll wrap the RouterProvider component with the <ProjectsProvider> component.
const App = () => {
  const { theme } = useContext(ThemeContext);
  
  // Apply theme to document element for consistent theming
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <div className="h-screen w-full mx-auto py-2">
      <TranslationProvider>
        <ProjectsProvider>
          <MembersProvider>
            <RouterProvider router={router} />
          </MembersProvider>
        </ProjectsProvider>
      </TranslationProvider>
    </div>
  );
};
export default App;
