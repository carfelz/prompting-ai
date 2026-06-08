import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PromptProvider } from "@/context/promptContext";
import { AuthProvider, useAuth } from "@/context/authContext";
import { Header } from "@/components/header/Header";
import { PromptForm } from "@/components/promptForm/PromptForm";
import { PromptOutput } from "@/components/promptOutput/PromptOutput";
import { AuthPage } from "@/components/auth/authPage";
import { SettingsPage } from "@/components/settings/settingsPage";
import { Loader2 } from "lucide-react";

/**
 * AppContent wraps components inside AuthContext access.
 * Performs hash-based routing and authentication gate rendering.
 */
function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [route, setRoute] = useState(window.location.hash || "#/");

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash || "#/");
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Authenticating session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-md px-4 py-8">
        <AuthPage />
      </div>
    );
  }

  // Hash-based routing view selector
  const isSettingsRoute = route.startsWith("#/settings");

  return (
    <div className="mx-auto min-h-screen w-full max-w-2xl px-4 pb-16">
      {isSettingsRoute ? (
        <div className="pt-8">
          <SettingsPage />
        </div>
      ) : (
        <>
          <Header onSettingsClick={() => (window.location.hash = "#/settings")} />

          <main className="space-y-8">
            <PromptForm
              onApiKeyRequired={() => (window.location.hash = "#/settings")}
            />
            <PromptOutput />
          </main>
        </>
      )}
    </div>
  );
}

/**
 * Root Application component setting up global providers.
 */
function App() {
  return (
    <AuthProvider>
      <PromptProvider>
        <TooltipProvider delay={300}>
          <AppContent />
          <Toaster position="bottom-right" />
        </TooltipProvider>
      </PromptProvider>
    </AuthProvider>
  );
}

export default App;
