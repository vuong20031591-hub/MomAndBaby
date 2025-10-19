"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react";

interface Setting {
  _id: string;
  key: string;
  value: string;
  description?: string;
  updatedAt: string;
}

export default function SettingsPage() {
  const [imagineApiKey, setImagineApiKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [currentSetting, setCurrentSetting] = useState<Setting | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get<{ success: boolean; data: Setting }>(
        "/admin/settings/IMAGINE_API_KEY"
      );
      
      if (response?.data?.data) {
        setCurrentSetting(response.data.data);
        setImagineApiKey(response.data.data.value);
      }
    } catch (error: any) {
      // 404 is OK - setting doesn't exist yet
      if (error.status !== 404) {
        console.error("Error fetching settings:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!imagineApiKey.trim()) {
      setMessage({ type: "error", text: "API key cannot be empty" });
      return;
    }

    try {
      setIsSaving(true);
      setMessage(null);

      await apiClient.put("/admin/settings/IMAGINE_API_KEY", {
        value: imagineApiKey.trim(),
        description: "Imagine.art API key for AI image generation",
      });

      setMessage({ type: "success", text: "Settings saved successfully!" });
      
      // Refresh settings
      await fetchSettings();
    } catch (error: any) {
      console.error("Error saving settings:", error);
      setMessage({
        type: "error",
        text: error.message || "Failed to save settings",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600 mt-1">
          Configure system settings and API keys
        </p>
      </div>

      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "default"}>
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>AI Image Generation</CardTitle>
          <CardDescription>
            Configure Imagine.art API key for generating article images
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="imagine-api-key">Imagine.art API Key</Label>
                <Input
                  id="imagine-api-key"
                  type="password"
                  placeholder="vk-xxxxxxxxxxxxxx"
                  value={imagineApiKey}
                  onChange={(e) => setImagineApiKey(e.target.value)}
                  disabled={isSaving}
                />
                <p className="text-sm text-gray-500">
                  Get your API key from{" "}
                  <a
                    href="https://platform.imagine.art/api/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Imagine.art API Keys
                  </a>
                </p>
              </div>

              {currentSetting && (
                <div className="text-sm text-gray-500">
                  Last updated: {new Date(currentSetting.updatedAt).toLocaleString()}
                </div>
              )}

              <Button
                onClick={handleSave}
                disabled={isSaving || !imagineApiKey.trim()}
                className="w-full sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                  </>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Information</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• API key is stored securely in database (not in environment files)</li>
            <li>• If no API key configured, system will fallback to Pollinations.ai (free, may have watermarks)</li>
            <li>• Changes take effect immediately without server restart</li>
            <li>• Recommended: Use Imagine.art API for professional, watermark-free images</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
