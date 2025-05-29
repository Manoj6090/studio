import { SettingsForm } from '@/components/settings/SettingsForm';
import { AppHeader } from '@/components/navigation/AppHeader';

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8">
        <SettingsForm />
      </main>
    </div>
  );
}
