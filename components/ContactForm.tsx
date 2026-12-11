'use client'

import { plain } from '@/lib/bold'
import { Check, ChevronDown } from 'lucide-react'
import { useContext, useMemo, useState, useTransition } from 'react'

import { EditContext, T } from './editable/Editable'
import { Button } from './ui/Button'

const cleanPhoneInput = (event: React.FormEvent<HTMLInputElement>) => {
  event.currentTarget.value = event.currentTarget.value.replace(/[^0-9+()\s.-]/g, '')
}

export function ContactForm({
  intro,
  availabilityText,
  contactReasons,
  texts
}: {
  texts?: Record<string, string>
  intro?: React.ReactNode
  availabilityText?: React.ReactNode
  contactReasons: string[]
}) {
  const editing = useContext(EditContext)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const formStartedAt = useMemo(() => Date.now().toString(), [])

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = Object.fromEntries(formData.entries())

    startTransition(async () => {
      try {
        const response = await fetch('/contact/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const result = await response.json().catch(() => ({}))

        if (!response.ok) {
          setError(result.error || 'Versturen is niet gelukt. Probeer het later opnieuw.')
          return
        }

        form.reset()
        setSent(true)
      } catch {
        setError('Versturen is niet gelukt. Controleer je verbinding en probeer opnieuw.')
      }
    })
  }

  if (sent) {
    return (
      <div className="form-success">
        <span><Check size={30} /></span>
        <h3>Dankjewel - je bericht is verstuurd</h3>
        <p>Ik neem zo snel mogelijk contact met je op.</p>
        <Button variant="secondary" onClick={() => setSent(false)}>Nieuw bericht</Button>
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      {intro ? <p className="form-intro">{intro}</p> : null}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="form-honeypot" aria-hidden="true" />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="form-honeypot" aria-hidden="true" />
      <input type="hidden" name="formStartedAt" value={formStartedAt} />
      <div className="form-grid">
        <Field label={<T k="texts.formName" v={texts?.formName || 'Naam'} />} name="naam" required placeholder="Je naam" />
        <Field label={<T k="texts.formEmail" v={texts?.formEmail || 'E-mailadres'} />} name="email" type="email" required placeholder="naam@voorbeeld.nl" />
      </div>
      <div className="form-grid">
        <Field
          label={<T k="texts.formPhone" v={texts?.formPhone || 'Telefoon'} />}
          name="telefoon"
          type="tel"
          placeholder="06 12 34 56 78"
          hint={<T k="texts.formPhoneHint" v={texts?.formPhoneHint || 'Optioneel - alleen cijfers, spaties en +'} />}
          inputMode="tel"
          pattern="[0-9+()\s.-]{10,20}"
          maxLength={20}
          onInput={cleanPhoneInput}
        />
        <label className="field">
          <span><T k="texts.formReason" v={texts?.formReason || 'Waarmee kan ik je helpen?'} /></span>
          <span className="select-wrap">
            <select name="redenVoorContact" defaultValue="">
              <option value="" disabled>Maak een keuze...</option>
              {contactReasons.map((reason) => <option key={reason} value={reason}>{plain(reason)}</option>)}
            </select>
            <ChevronDown size={18} />
          </span>
        </label>
      </div>
      {editing ? (
        <div className="kn-choices">
          <strong>Keuzes in het keuzemenu (één per regel, klik om te wijzigen)</strong>
          <T k="contactReasonChoices" v={contactReasons.join('\n')} />
        </div>
      ) : null}
      <label className="field">
        <span><T k="texts.formMessage" v={texts?.formMessage || 'Bericht'} /> <small aria-hidden="true">*</small></span>
        <textarea name="bericht" rows={5} required maxLength={2000} placeholder="Vertel kort waar je tegenaan loopt..." />
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="form-actions">
        <Button type="submit" size="lg" disabled={isPending}>{isPending ? 'Versturen...' : <T k="texts.formSend" v={texts?.formSend || 'Verstuur bericht'} />}</Button>
        <small>{availabilityText || 'Je gegevens worden vertrouwelijk behandeld.'}</small>
      </div>
      <p className="form-note"><T k="texts.formNote" v={texts?.formNote || 'Dit formulier gebruikt spambeveiliging. Verstuur je bericht daarom niet meerdere keren achter elkaar.'} /></p>
    </form>
  )
}

function Field({ label, hint, required, ...props }: { label: React.ReactNode; hint?: React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'label'>) {
  return (
    <label className="field">
      <span>{label}{required ? <small aria-hidden="true">*</small> : null}</span>
      <input required={required} {...props} />
      {hint ? <small>{hint}</small> : null}
    </label>
  )
}
