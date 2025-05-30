
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, PlusCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface Settings {
  tempUnit: 'C' | 'F';
  timeFormat: '12h' | '24h';
  enableSounds: boolean;
  enableAiTips: boolean;
  savedLocations: { id: string; name: string }[];
}

const initialSettings: Settings = {
  tempUnit: 'C',
  timeFormat: '24h',
  enableSounds: true,
  enableAiTips: true,
  savedLocations: [
    { id: '1', name: 'New York, NY' },
    { id: '2', name: 'London, UK' },
  ],
};

export function SettingsForm() {
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [newLocation, setNewLocation] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // Load settings from localStorage if available
    const savedSettings = localStorage.getItem('weatherwise_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleSettingChange = (key: keyof Settings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleAddLocation = () => {
    if (newLocation.trim() === '') return;
    const newLoc = { id: Date.now().toString(), name: newLocation.trim() };
    handleSettingChange('savedLocations', [...settings.savedLocations, newLoc]);
    setNewLocation('');
  };

  const handleRemoveLocation = (id: string) => {
    handleSettingChange('savedLocations', settings.savedLocations.filter(loc => loc.id !== id));
  };

  const handleSaveChanges = () => {
    localStorage.setItem('weatherwise_settings', JSON.stringify(settings));
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated.",
    });
    router.push('/dashboard');
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg" suppressHydrationWarning>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>Customize your WeatherWise experience.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="tempUnit">Temperature Unit</Label>
          <Select
            value={settings.tempUnit}
            onValueChange={(value: 'C' | 'F') => handleSettingChange('tempUnit', value)}
            suppressHydrationWarning
          >
            <SelectTrigger id="tempUnit" suppressHydrationWarning>
              <SelectValue placeholder="Select unit" suppressHydrationWarning />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="C">Celsius (°C)</SelectItem>
              <SelectItem value="F">Fahrenheit (°F)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timeFormat">Time Format</Label>
           <Select
            value={settings.timeFormat}
            onValueChange={(value: '12h' | '24h') => handleSettingChange('timeFormat', value)}
            suppressHydrationWarning
          >
            <SelectTrigger id="timeFormat" suppressHydrationWarning>
              <SelectValue placeholder="Select format" suppressHydrationWarning />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="12h">12-hour</SelectItem>
              <SelectItem value="24h">24-hour</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between rounded-lg border p-4">
          <Label htmlFor="enableSounds" className="flex flex-col space-y-1">
            <span>Enable Sounds</span>
            <span className="font-normal leading-snug text-muted-foreground">
              Play sound effects for certain actions.
            </span>
          </Label>
          <Switch
            id="enableSounds"
            checked={settings.enableSounds}
            onCheckedChange={(checked) => handleSettingChange('enableSounds', checked)}
            suppressHydrationWarning
          />
        </div>
        
        <div className="flex items-center justify-between rounded-lg border p-4">
          <Label htmlFor="enableAiTips" className="flex flex-col space-y-1">
            <span>AI Weather Tips</span>
            <span className="font-normal leading-snug text-muted-foreground">
              Receive smart tips from our AI assistant.
            </span>
          </Label>
          <Switch
            id="enableAiTips"
            checked={settings.enableAiTips}
            onCheckedChange={(checked) => handleSettingChange('enableAiTips', checked)}
            suppressHydrationWarning
          />
        </div>

        <div className="space-y-2">
          <Label>Saved Locations</Label>
          {settings.savedLocations.map(loc => (
            <div key={loc.id} className="flex items-center justify-between p-2 border rounded-md">
              <span>{loc.name}</span>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveLocation(loc.id)} suppressHydrationWarning>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          <div className="flex items-center space-x-2 pt-2">
            <Input 
              placeholder="Add new location" 
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              suppressHydrationWarning
            />
            <Button onClick={handleAddLocation} size="icon" suppressHydrationWarning>
              <PlusCircle className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <Button onClick={handleSaveChanges} className="w-full sm:w-auto" suppressHydrationWarning>Save Changes</Button>
      </CardContent>
    </Card>
  );
}
