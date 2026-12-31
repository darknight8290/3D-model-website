
import { useState } from 'react'
import {
  Settings as SettingsIcon,
  Globe,
  Mail,
  Phone,
  MapPin,
  Save,
  RefreshCw,
} from 'lucide-react'

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    siteName: 'MarkexaIndia',
    email: '',
    phone: '',
    location: 'India',
    description: 'Creative digital agency.',
  })

  const [message, setMessage] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    })
    setMessage('')
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()

    // Backend integration will be added next.
    setMessage('Settings form is ready. Backend saving is not connected yet.')
  }

  const handleReset = () => {
    setSettings({
      siteName: 'MarkexaIndia',
      email: '',
      phone: '',
      location: 'India',
      description: 'Creative digital agency.',
    })
    setMessage('')
  }

  const fields = [
    {
      name: 'siteName',
      label: 'Website Name',
      icon: Globe,
      placeholder: 'Website name',
    },
    {
      name: 'email',
      label: 'Contact Email',
      icon: Mail,
      placeholder: 'hello@example.com',
    },
    {
      name: 'phone',
      label: 'Contact Phone',
      icon: Phone,
      placeholder: '+91 XXXXX XXXXX',
    },
    {
      name: 'location',
      label: 'Business Location',
      icon: MapPin,
      placeholder: 'Your location',
    },
  ] as const

  return (
    <div className="space-y-7">

      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#C9943A] mb-3">
          Configuration
        </p>

        <h2 className="text-2xl sm:text-3xl font-semibold">
          Website Settings
        </h2>

        <p className="text-sm text-white/40 mt-2">
          Manage your website's general information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        <section className="bg-[#10151F] border border-white/[0.07] rounded-xl p-5 sm:p-7">

          <div className="flex items-center gap-3 mb-7">
            <div className="w-10 h-10 rounded-lg bg-[#C9943A]/10 flex items-center justify-center text-[#C9943A]">
              <SettingsIcon size={20} />
            </div>

            <div>
              <h3 className="font-semibold">General Information</h3>
              <p className="text-xs text-white/35 mt-1">
                Basic website details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {fields.map((field) => {
              const Icon = field.icon

              return (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="block text-sm text-white/60 mb-2"
                  >
                    {field.label}
                  </label>

                  <div className="flex items-center gap-3 bg-[#080B12] border border-white/10 rounded-lg px-3">
                    <Icon size={17} className="text-white/30" />

                    <input
                      id={field.name}
                      name={field.name}
                      type="text"
                      value={settings[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className="w-full bg-transparent py-3 outline-none text-sm text-white placeholder:text-white/20"
                    />
                  </div>
                </div>
              )
            })}

          </div>

          <div className="mt-6">
            <label
              htmlFor="description"
              className="block text-sm text-white/60 mb-2"
            >
              Website Description
            </label>

            <textarea
              id="description"
              name="description"
              rows={4}
              value={settings.description}
              onChange={handleChange}
              className="w-full bg-[#080B12] border border-white/10 rounded-lg p-3 outline-none text-sm text-white resize-y"
            />
          </div>

        </section>

        {message && (
          <p role="status" className="text-sm text-amber-300">
            {message}
          </p>
        )}

        <div className="flex flex-wrap gap-3">

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C9943A] text-[#080B12] font-semibold text-sm hover:bg-[#D5A34A] transition-colors"
          >
            <Save size={17} />
            Save Settings
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-3 rounded-lg border border-white/10 text-white/60 text-sm hover:bg-white/[0.05]"
          >
            <RefreshCw size={16} />
            Reset
          </button>

        </div>

      </form>
    </div>
  )
}
