'use client'

import { useState } from 'react'

import { Chooser } from '@/components/editor/MediaField'

import { thumb } from './api'
import type { Input } from './sections'

const get = (data: any, name: string) => name.split('.').reduce((value, part) => value?.[part], data)
const set = (data: any, name: string, value: unknown) => {
  const [first, second] = name.split('.') as [string, string?]
  return { ...data, [first]: second ? { ...data[first], [second]: value } : value }
}

function Rows({ field, value, onChange }: { field: Input; value: any[]; onChange: (value: any[]) => void }) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return
    const next = [...value]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }
  return (
    <fieldset>
      <legend>{field.label}</legend>
      {value.map((row, index) => (
        <div className="kn-row" key={row.id || index}>
          {field.rows!.map((part) => <input key={part.name} aria-label={part.label} placeholder={part.label} value={row[part.name] || ''} onChange={(event) => onChange(value.map((old, at) => (at === index ? { ...old, [part.name]: event.target.value } : old)))} />)}
          <button type="button" className="kn-btn" aria-label="Omhoog" onClick={() => move(index, index - 1)}>↑</button>
          <button type="button" className="kn-btn" aria-label="Omlaag" onClick={() => move(index, index + 1)}>↓</button>
          <button type="button" className="kn-btn kn-btn-danger" aria-label="Verwijderen" onClick={() => onChange(value.filter((_, at) => at !== index))}>×</button>
        </div>
      ))}
      <button type="button" className="kn-btn" onClick={() => onChange([...value, {}])}>+ Regel</button>
    </fieldset>
  )
}

/** A plain form for what is not typed on a page. Only changed fields are handed to onSave. */
export function Form({ fields, initial, categories, onSave, children }: { fields: Input[]; initial: any; categories?: any[]; onSave: (changes: Record<string, unknown>) => Promise<void>; children?: React.ReactNode }) {
  const [data, setData] = useState(initial)
  const [changed, setChanged] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const put = (name: string, value: unknown) => {
    setData((before: any) => set(before, name, value))
    setChanged((before) => [...new Set([...before, name.split('.')[0]!])])
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    await onSave(Object.fromEntries(changed.map((name) => {
      const value = data[name]
      const image = fields.find((entry) => entry.name === name)?.type === 'image'
      return [name, image ? value?.id ?? value ?? null : value]
    })))
    setChanged([])
    setBusy(false)
  }

  const control = (field: Input, value: any) => {
    if (field.type === 'long') return <textarea rows={3} value={value || ''} onChange={(event) => put(field.name, event.target.value)} />
    if (field.type === 'select') return <select value={value || ''} onChange={(event) => put(field.name, event.target.value)}>{field.options!.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    if (field.type === 'date') return <input type="date" value={String(value || '').slice(0, 10)} onChange={(event) => put(field.name, event.target.value ? `${event.target.value}T12:00:00.000Z` : null)} />
    if (field.type === 'number') return <input type="number" value={value ?? 0} onChange={(event) => put(field.name, Number(event.target.value))} />
    return <input value={value || ''} onChange={(event) => put(field.name, event.target.value)} />
  }

  return (
    <form className="kn-form" onSubmit={save}>
      {fields.map((field) => {
        const value = get(data, field.name)
        if (field.type === 'rows') return <Rows key={field.name} field={field} value={value || []} onChange={(next) => put(field.name, next)} />
        if (field.type === 'check') return <label key={field.name} className="kn-check"><input type="checkbox" checked={Boolean(value)} onChange={(event) => put(field.name, event.target.checked)} />{field.label}</label>
        if (field.type === 'image') return (
          <div key={field.name}>
            {field.label}
            {value?.url ? <img className="kn-preview" src={thumb(value)} alt="" /> : <span className="kn-muted">Standaard</span>}
            <Chooser onPick={(media) => put(field.name, media)} />
          </div>
        )
        if (field.type === 'categories') {
          const picked: number[] = (value || []).map((entry: any) => entry?.id ?? entry)
          return (
            <fieldset key={field.name}>
              <legend>{field.label}</legend>
              {categories?.map((category) => <label key={category.id} className="kn-check"><input type="checkbox" checked={picked.includes(category.id)} onChange={(event) => put(field.name, event.target.checked ? [...picked, category.id] : picked.filter((id) => id !== category.id))} />{category.title}</label>)}
            </fieldset>
          )
        }
        return <label key={field.name}>{field.label}{control(field, value)}</label>
      })}
      <div className="kn-actions">
        <button type="submit" className="kn-btn kn-btn-main" disabled={busy || !changed.length}>Opslaan</button>
        {children}
      </div>
    </form>
  )
}
