import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/authContext";
import { usePrompt } from "@/context/promptContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  User,
  KeyRound,
  FileText,
  Search,
  ChevronLeft,
  Trash2,
  Copy,
  Check,
  Eye,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

interface SavedPrompt {
  id: string;
  role: string;
  task: string;
  context: string;
  expectation: string;
  generatedText: string;
  intent: string;
  createdAt: string;
}

export function SettingsPage() {
  const { user, saveApiKey, clearApiKey, deleteAccount, logout } = useAuth();
  const { updateField } = usePrompt();
  
  // Track active sub-view: "general" | "users" | "prompts"
  const [activeTab, setActiveTab] = useState<"general" | "users" | "prompts">("general");
  
  // API Key Form State
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Prompts Library State
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [search, setSearch] = useState("");
  const [intents, setIntents] = useState<string[]>([]);
  const [selectedIntent, setSelectedIntent] = useState("");
  const [promptsLoading, setPromptsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedPromptId, setExpandedPromptId] = useState<string | null>(null);

  // Sync hash routing on tab click
  const selectTab = (tab: "general" | "users" | "prompts") => {
    setActiveTab(tab);
    if (tab === "general") window.location.hash = "#/settings";
    else if (tab === "users") window.location.hash = "#/settings/users";
    else if (tab === "prompts") window.location.hash = "#/settings/prompts";
  };

  // Synchronize component activeTab with URL hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#/settings/users") {
        setActiveTab("users");
      } else if (hash === "#/settings/prompts") {
        setActiveTab("prompts");
      } else {
        setActiveTab("general");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange(); // Initial check
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Fetch unique intents list
  const fetchIntents = useCallback(async () => {
    try {
      const res = await fetch("/api/prompts/intents");
      if (res.ok) {
        const data = await res.json();
        setIntents(data.intents || []);
      }
    } catch (err) {
      console.error("Error fetching intents:", err);
    }
  }, []);

  // Fetch user prompts
  const fetchPrompts = useCallback(async () => {
    setPromptsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append("search", search);
      if (selectedIntent) queryParams.append("intent", selectedIntent);

      const res = await fetch(`/api/prompts?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts || []);
      }
    } catch {
      toast.error("Failed to load prompts library.");
    } finally {
      setPromptsLoading(false);
    }
  }, [search, selectedIntent]);

  // Load appropriate data when tab changes or search queries alter
  useEffect(() => {
    if (activeTab === "prompts") {
      fetchIntents();
      fetchPrompts();
    }
  }, [activeTab, fetchIntents, fetchPrompts]);

  // Handle API key updates
  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) {
      setValidationError("API key cannot be empty.");
      return;
    }
    if (!apiKeyInput.trim().startsWith("sk-ant-")) {
      setValidationError('Anthropic keys must start with "sk-ant-".');
      return;
    }

    try {
      await saveApiKey(apiKeyInput.trim());
      setApiKeyInput("");
      setValidationError(null);
      toast.success("API key stored securely in database.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save API key.";
      setValidationError(msg);
    }
  };

  // Handle API key removal
  const handleClearApiKey = async () => {
    if (confirm("Are you sure you want to clear your stored Anthropic API key?")) {
      try {
        await clearApiKey();
        toast.success("API key cleared.");
      } catch {
        toast.error("Failed to clear API key.");
      }
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    const doubleCheck = confirm(
      "WARNING: This action is permanent. Deleting your account will immediately erase your profile, API keys, and all saved prompts from the database.\n\nAre you sure you want to continue?"
    );
    if (doubleCheck) {
      try {
        await deleteAccount();
        toast.success("Your account and all associated prompts have been deleted.");
      } catch {
        toast.error("Failed to delete account.");
      }
    }
  };

  // Copy prompt text to clipboard
  const handleCopyPrompt = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Copy failed.");
    }
  };

  // Copy details back to editor
  const handleRestorePrompt = (prompt: SavedPrompt) => {
    updateField("role", prompt.role);
    updateField("task", prompt.task);
    updateField("context", prompt.context);
    updateField("expectation", prompt.expectation);
    
    // Redirect back to generator form
    window.location.hash = "#/";
    toast.success("Prompt inputs restored to editor!");
  };

  return (
    <div className="space-y-6">
      {/* Back to Generator button */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => (window.location.hash = "#/")}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Generator
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="text-muted-foreground"
        >
          Log Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <Card className="md:col-span-1 border-border/50 bg-card/40">
          <CardHeader className="p-4">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Settings Menu
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            <Button
              variant={activeTab === "general" ? "secondary" : "ghost"}
              className="w-full justify-start gap-2 h-9 text-sm"
              onClick={() => selectTab("general")}
            >
              <KeyRound className="h-4 w-4" />
              API Key Config
            </Button>
            <Button
              variant={activeTab === "users" ? "secondary" : "ghost"}
              className="w-full justify-start gap-2 h-9 text-sm"
              onClick={() => selectTab("users")}
              id="settings-users-tab"
            >
              <User className="h-4 w-4" />
              User Profile
            </Button>
            <Button
              variant={activeTab === "prompts" ? "secondary" : "ghost"}
              className="w-full justify-start gap-2 h-9 text-sm"
              onClick={() => selectTab("prompts")}
              id="settings-prompts-tab"
            >
              <FileText className="h-4 w-4" />
              Prompts Library
            </Button>
          </CardContent>
        </Card>

        {/* Settings Tab Content */}
        <div className="md:col-span-3">
          {/* Tab 1: API Key Config */}
          {activeTab === "general" && (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <KeyRound className="h-5 w-5 text-primary" />
                  Anthropic API Key Configuration
                </CardTitle>
                <CardDescription>
                  Configure your Anthropic key. To avoid saving credentials in insecure browser
                  localStorage, keys are symmetrically encrypted on the server.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={handleSaveApiKey} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="settings-api-key">API Key</Label>
                    <Input
                      id="settings-api-key"
                      type="password"
                      placeholder={user?.hasApiKey ? "••••••••••••••••••••" : "sk-ant-..."}
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                    />
                    {validationError && (
                      <p className="text-xs text-destructive">{validationError}</p>
                    )}
                    {user?.hasApiKey && (
                      <p className="text-xs text-green-500 font-medium flex items-center gap-1">
                        ✓ API key is currently configured
                      </p>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit">
                      Save Key
                    </Button>
                    {user?.hasApiKey && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleClearApiKey}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        Clear Key
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Tab 2: User Profile (settings/users) */}
          {activeTab === "users" && (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <User className="h-5 w-5 text-primary" />
                  User Profile Details
                </CardTitle>
                <CardDescription>
                  Details of your authenticated session.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4 border border-border/50 rounded-lg p-4 bg-muted/20 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground block">Name</span>
                    <span className="font-medium text-foreground">{user?.name || "Not provided"}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Email</span>
                    <span className="font-medium text-foreground">{user?.email}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Authentication Provider</span>
                    <span className="font-medium text-foreground">
                      {user?.isGoogleUser ? "Google OAuth" : "Credentials (Email/Password)"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Member Since</span>
                    <span className="font-medium text-foreground">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}
                    </span>
                  </div>
                </div>

                <div className="border border-destructive/20 bg-destructive/5 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 text-destructive font-medium text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Danger Zone</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Deleting your account deletes all records permanently, including your user login info
                    and all generated prompts. This cannot be undone.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 3: Prompts Library (settings/prompts) */}
          {activeTab === "prompts" && (
            <Card className="border-border/50">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FileText className="h-5 w-5 text-primary" />
                  Prompts Library
                </CardTitle>
                <CardDescription>
                  Browse and search your previously generated prompts.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search / Filter bar */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Search prompts (role, task, etc.)..."
                      className="pl-9 h-9"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none w-full sm:w-48"
                    value={selectedIntent}
                    onChange={(e) => setSelectedIntent(e.target.value)}
                  >
                    <option value="">All Intents</option>
                    {intents.map((intent) => (
                      <option key={intent} value={intent}>
                        {intent}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Library Prompts List */}
                {promptsLoading ? (
                  <div className="py-12 text-center text-muted-foreground text-sm">
                    Loading prompts...
                  </div>
                ) : prompts.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground text-sm border border-dashed rounded-lg">
                    No prompts found. Create prompts in the generator to build your library.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {prompts.map((prompt) => (
                      <Card key={prompt.id} className="border-border bg-card/30 overflow-hidden">
                        <CardHeader className="p-4 pb-2 bg-muted/20 flex flex-row items-center justify-between">
                          <div>
                            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                              {prompt.intent}
                            </span>
                            <span className="text-[10px] text-muted-foreground ml-3">
                              {new Date(prompt.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title="Restore to editor"
                              onClick={() => handleRestorePrompt(prompt)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title="Copy prompt text"
                              onClick={() => handleCopyPrompt(prompt.generatedText, prompt.id)}
                            >
                              {copiedId === prompt.id ? (
                                <Check className="h-3.5 w-3.5 text-green-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title={expandedPromptId === prompt.id ? "Hide details" : "Show details"}
                              onClick={() => setExpandedPromptId(expandedPromptId === prompt.id ? null : prompt.id)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 text-xs space-y-3">
                          <p className="font-semibold text-foreground line-clamp-1">
                            Role: <span className="font-normal text-muted-foreground">{prompt.role}</span>
                          </p>
                          <p className="font-semibold text-foreground line-clamp-1">
                            Task: <span className="font-normal text-muted-foreground">{prompt.task}</span>
                          </p>
                          
                          {expandedPromptId === prompt.id && (
                            <div className="pt-2 border-t space-y-3 animate-in fade-in duration-200">
                              {prompt.context && (
                                <div>
                                  <span className="font-semibold text-foreground block mb-0.5">Context</span>
                                  <span className="text-muted-foreground whitespace-pre-line">{prompt.context}</span>
                                </div>
                              )}
                              {prompt.expectation && (
                                <div>
                                  <span className="font-semibold text-foreground block mb-0.5">Expectation</span>
                                  <span className="text-muted-foreground whitespace-pre-line">{prompt.expectation}</span>
                                </div>
                              )}
                              <div className="bg-muted/40 p-3 rounded border border-border">
                                <span className="font-semibold text-foreground block mb-1">Generated Output</span>
                                <p className="text-muted-foreground whitespace-pre-line">{prompt.generatedText}</p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
