import { T } from './Editable'

/** A word on a card. Sample cards that are not in the database stay as they are. */
export function C({ of, id, field, v }: { of: string; id?: unknown; field: string; v?: string | null }) {
  return typeof id === 'number' ? <T k={`cards.${of}.${id}.${field}`} v={v} /> : <>{v}</>
}
