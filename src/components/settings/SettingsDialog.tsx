import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';

type Personality = 'default' | 'creative' | 'precise' | 'friendly' | 'direct';

type SettingsState = {
  enableCustomization: boolean;
  personality: Personality;
  styles: string[];
  nickname: string;
  occupation: string;
  customInstructions: string;
};

const DEFAULTS: SettingsState = {
  enableCustomization: false,
  personality: 'default',
  styles: ['Straight shooting', 'Encouraging'],
  nickname: '',
  occupation: '',
  customInstructions: '',
};

const STYLE_PRESETS = ['Chatty', 'Witty', 'Straight shooting', 'Encouraging', 'Gen Z'] as const;
const STORAGE_KEY = 'tutorai.settings.v1';

export interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({ open, onOpenChange }) => {
  const { toast } = useToast();
  const [state, setState] = React.useState<SettingsState>(DEFAULTS);
  const controlsDisabled = true; // Feature not available yet
  const { theme = 'system', setTheme } = useTheme();

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: SettingsState = JSON.parse(raw);
        setState({ ...DEFAULTS, ...parsed });
      }
    } catch {}
  }, []);

  const toggleStyle = (s: string) => {
    setState((prev) => {
      const exists = prev.styles.includes(s);
      const styles = exists ? prev.styles.filter((x) => x !== s) : [...prev.styles, s];
      return { ...prev, styles };
    });
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    toast({ title: 'Settings saved', description: 'Your personalization preferences are stored on this device.' });
    onOpenChange(false);
  };

  const handleReset = () => {
    setState(DEFAULTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULTS));
    toast({ title: 'Defaults restored', description: 'Reverted to default settings.' });
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Blurred overlay that respects theme (darker in dark mode) */}
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 dark:bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Softer, subtler blobs in dark mode to avoid bright wash */}
            <div className="absolute -top-10 left-1/4 h-72 w-72 rounded-full bg-pink-300/30 dark:bg-pink-400/10 blur-xl" />
            <div className="absolute top-1/3 -left-10 h-72 w-72 rounded-full bg-blue-300/30 dark:bg-blue-400/10 blur-xl" />
            <div className="absolute bottom-0 right-1/5 h-80 w-80 rounded-full bg-amber-300/30 dark:bg-amber-400/10 blur-xl" />
          </div>
        </Dialog.Overlay>

  <Dialog.Content className="fixed left-1/2 top-1/2 z-50 grid w-[92vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 gap-3 rounded-none sm:rounded-xl border bg-background p-4 sm:p-6 shadow-lg duration-200 max-h-[85vh] overflow-y-auto data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <button
            className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div>
            <h2 className="text-xl font-semibold">Personalization</h2>
            <p className="text-sm text-muted-foreground">Customize how Tutor AI responds to you.</p>
          </div>

          {/* Appearance / Theme */}
          <Card className="mb-0">
            <CardHeader className="px-3 py-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Appearance</CardTitle>
                <div className="max-w-xs">
                  <Select value={theme} onValueChange={(v) => setTheme(v as 'light' | 'dark' | 'system')}>
                    <SelectTrigger id="theme">
                      <SelectValue placeholder="System" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-3 py-2 -mt-4">
              <p className="text-sm text-muted-foreground">Choose how tutor.ai looks on your device. System follows your OS appearance.</p>
            </CardContent>
          </Card>

          <Card className="mb-1">
            <CardHeader className="p-4 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Enable customization</CardTitle>
                </div>
                <Switch
                  checked={false}
                  disabled
                  aria-label="Enable customization"
                />
              </div>
            </CardHeader>
          </Card>

          <Card className="mb-1">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">tutor.ai's Personality</CardTitle>
                <div className="max-w-xs">
                  <Select
                    value={state.personality}
                    onValueChange={(v: Personality) => setState((s) => ({ ...s, personality: v }))}
                  >
                    <SelectTrigger id="personality" disabled={controlsDisabled} className={controlsDisabled ? 'opacity-60 cursor-not-allowed' : ''}>
                      <SelectValue placeholder="Default" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                      <SelectItem value="precise">Precise</SelectItem>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="direct">Direct</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="max-w-sm">
                {/* Custom instructions content continues here */}
              </div>

              <div>
                <Label className="mb-1 mt-2 block">Custom instructions</Label>
                <Input
                  placeholder="Additional behavior, style, and tone preferences"
                  value={state.customInstructions}
                  onChange={(e) => setState((s) => ({ ...s, customInstructions: e.target.value }))}
                  className="mb-2"
                  disabled={controlsDisabled}
                />
                <div className="flex flex-wrap gap-2">
                  {STYLE_PRESETS.map((s) => {
                    const active = state.styles.includes(s);
                    return (
                      <Badge
                        key={s}
                        variant={active ? 'default' : 'secondary'}
                        className={`${active ? '' : 'cursor-pointer'} ${controlsDisabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                        onClick={() => { if (!controlsDisabled) toggleStyle(s); }}
                        aria-disabled={controlsDisabled}
                      >
                        {s}
                      </Badge>
                    );
                  })}
                  <Badge variant="secondary" title="More">…</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 py-2">
              <CardTitle className="text-base">About you</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="nickname">Nickname</Label>
                  <Input
                    id="nickname"
                    placeholder="What should Tutor AI call you?"
                    value={state.nickname}
                    onChange={(e) => setState((s) => ({ ...s, nickname: e.target.value }))}
                    className="w-full"
                    disabled={controlsDisabled}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <Button onClick={handleSave} disabled>Save</Button>
                <Button variant="secondary" onClick={handleReset} disabled>Reset</Button>
              </div>
            </CardContent>
          </Card>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default SettingsDialog;
