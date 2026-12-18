import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import type { AppSettings } from '../../shared/types'

interface SettingsViewProps {
  settings: AppSettings
  onSaveSettings: (next: AppSettings) => Promise<void>
}

const FONT_SIZE_OPTIONS: Array<{ label: string; value: number }> = [
  { label: 'Compact (12px)', value: 12 },
  { label: 'Default (14px)', value: 14 },
  { label: 'Large (16px)', value: 16 },
  { label: 'Extra Large (18px)', value: 18 },
]

export const SettingsView = ({ settings, onSaveSettings }: SettingsViewProps) => {
  const [maxScanDepth, setMaxScanDepth] = useState(settings.maxScanDepth)
  const [ignoredText, setIgnoredText] = useState(settings.ignoredDirs.join(', '))
  const [fontSize, setFontSize] = useState(settings.fontSize)
  const [runOnStartup, setRunOnStartup] = useState(settings.runOnStartup)
  const [windowTheme, setWindowTheme] = useState(settings.windowTheme ?? 'acrylic')
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    setMaxScanDepth(settings.maxScanDepth)
    setIgnoredText(settings.ignoredDirs.join(', '))
    setFontSize(settings.fontSize)
    setRunOnStartup(settings.runOnStartup)
    setWindowTheme(settings.windowTheme ?? 'acrylic')
  }, [settings])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const ignoredDirs = ignoredText
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)

    await onSaveSettings({
      ...settings,
      maxScanDepth,
      ignoredDirs,
      fontSize,
      runOnStartup,
      windowTheme,
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2000)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-5xl space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-lg border border-white/10 bg-[#0F172A]/70 p-6 backdrop-blur-md">
          <div>
            <h2 className="text-base font-semibold text-white">Appearance</h2>
            <p className="mt-1 text-xs text-slate-400">
              Customize UI font size and window glass material.
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300">UI Font Size</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {FONT_SIZE_OPTIONS.map((option) => {
                const isSelected = fontSize === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFontSize(option.value)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#0DB7ED] bg-[#0DB7ED]/20 text-[#38BDF8]'
                        : 'border-slate-700 bg-[#0B1120]/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Window Theme</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'acrylic', label: 'Acrylic Glass' },
                  { id: 'mica', label: 'Mica' },
                  { id: 'solid', label: 'Solid Dark' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setWindowTheme(option.id)}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    windowTheme === option.id
                      ? 'border-[#1D63ED] bg-[#1D63ED]/20 text-[#38BDF8]'
                      : 'border-slate-700 bg-[#0B1120]/70 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-lg border border-white/10 bg-[#0F172A]/70 p-6 backdrop-blur-md">
          <div>
            <h2 className="text-base font-semibold text-white">System</h2>
            <p className="mt-1 text-xs text-slate-400">
              Configure Windows startup behavior.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-md border border-slate-800 bg-[#0B1120]/60 px-4 py-3">
            <div>
              <label className="block text-xs font-medium text-slate-200" htmlFor="runOnStartup">
                Run on Windows Startup
              </label>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Automatically launch AppUnion when you sign in to Windows.
              </p>
            </div>
            <input
              id="runOnStartup"
              type="checkbox"
              checked={runOnStartup}
              onChange={(event) => setRunOnStartup(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-[#1D63ED]"
            />
          </div>
        </section>
      </div>

      <section className="space-y-4 rounded-lg border border-white/10 bg-[#0F172A]/70 p-6 backdrop-blur-md">
        <div>
          <h2 className="text-base font-semibold text-white">Scanner</h2>
          <p className="mt-1 text-xs text-slate-400">
            Configure folder scan depth and ignored directories.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[200px_1fr]">
          <div>
            <label className="block text-xs font-medium text-slate-300" htmlFor="maxDepth">
              Max Subfolder Depth (1 - 5)
            </label>
            <input
              id="maxDepth"
              type="number"
              min={1}
              max={5}
              value={maxScanDepth}
              onChange={(event) => setMaxScanDepth(Number(event.target.value) || 2)}
              className="mt-1.5 w-full rounded-md border border-slate-700 bg-[#0B1120]/80 px-3 py-2 text-sm text-white focus:border-[#0DB7ED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300" htmlFor="ignoredDirs">
              Ignored Directories (comma-separated)
            </label>
            <textarea
              id="ignoredDirs"
              rows={3}
              value={ignoredText}
              onChange={(event) => setIgnoredText(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-700 bg-[#0B1120]/80 p-3 font-mono text-xs text-slate-200 focus:border-[#0DB7ED] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-md bg-[#1D63ED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1554D1]"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
        {savedNotice && <span className="text-xs text-emerald-400">Settings saved locally.</span>}
      </div>
    </form>
  )
}
