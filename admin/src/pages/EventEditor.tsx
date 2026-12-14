import { useState } from 'react';
import { format } from 'date-fns';
import { Check } from 'lucide-react';
import { type EventType, type ExpectedCrowd, type TempleEvent } from '@shared/index';
import { coverOf, covers } from '@/lib/campaigns';

export const eventTypes: Record<EventType, string> = {
  festival: 'Festival',
  'special-pooja': 'Special pooja',
  annadanam: 'Annadanam',
  cultural: 'Cultural',
  maintenance: 'Maintenance',
};
const levels: Record<ExpectedCrowd, number> = {
  normal: 1,
  high: 1.6,
  'very-high': 2.3,
  extreme: 3.1,
};

export function newEvent(date: Date): TempleEvent {
  const start = new Date(date);
  start.setHours(6, 0, 0, 0);
  return {
    id: 'evt-' + crypto.randomUUID(),
    name: '',
    nameTA: '',
    nameHI: '',
    date: start,
    type: 'festival',
    description: '',
    descriptionTA: '',
    expectedCrowd: 'normal',
    crowdMultiplier: 1,
    volunteersNeeded: 0,
    volunteersAssigned: 0,
    imageUrl: '/images/events/thaipusam.jpg',
  };
}
export default function EventEditor({
  event,
  events,
  save,
  close,
  locked,
}: {
  event: TempleEvent;
  events: TempleEvent[];
  save: (e: TempleEvent) => void;
  close: () => void;
  locked: boolean;
}) {
  const [form, update] = useState(event);
  const [start, setStart] = useState(format(event.date, "yyyy-MM-dd'T'HH:mm"));
  const [end, setEnd] = useState(event.endDate ? format(event.endDate, "yyyy-MM-dd'T'HH:mm") : '');
  const patch = (fields: Partial<TempleEvent>) => update((old) => ({ ...old, ...fields }));
  const others = events.filter(
    (e) =>
      e.id !== event.id &&
      !e.cancelled &&
      format(e.date, 'yyyy-MM-dd') <= (end || start).slice(0, 10) &&
      format(e.endDate ?? e.date, 'yyyy-MM-dd') >= start.slice(0, 10),
  );
  const assigned = form.volunteersAssigned ?? 0,
    needed = form.volunteersNeeded ?? 0;
  return (
    <form
      className="festival event-form"
      onSubmit={(e) => {
        e.preventDefault();
        const name = form.name.trim();
        if (!name || assigned > needed || (end && end <= start)) return;
        save({
          ...form,
          name,
          nameHI: form.nameHI || name,
          date: new Date(start),
          endDate: end ? new Date(end) : undefined,
        });
      }}
    >
      <div className="form-duo">
        <label>
          Event name
          <input
            required
            maxLength={90}
            pattern=".*\S.*"
            value={form.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <label>
          Tamil name
          <input value={form.nameTA} onChange={(e) => patch({ nameTA: e.target.value })} />
        </label>
        <label>
          Category
          <select value={form.type} onChange={(e) => patch({ type: e.target.value as EventType })}>
            {Object.entries(eventTypes).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Venue
          <input
            placeholder="Temple premises"
            value={form.venue ?? ''}
            onChange={(e) => patch({ venue: e.target.value })}
          />
        </label>
        <label>
          Starts (IST)
          <input
            type="datetime-local"
            required
            disabled={locked}
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          Ends (optional)
          <input
            type="datetime-local"
            min={start}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      {locked && <p>Cancel the scheduled announcement before changing the start time.</p>}
      {end && end <= start ? (
        <p role="alert">End time must be after the start.</p>
      ) : (
        others.length > 0 && (
          <p className="event-note">Also on these dates · {others.map((e) => e.name).join(', ')}</p>
        )
      )}
      <label>
        Description
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => patch({ description: e.target.value })}
        />
      </label>
      <label>
        Tamil description
        <textarea
          rows={2}
          value={form.descriptionTA}
          onChange={(e) => patch({ descriptionTA: e.target.value })}
        />
      </label>
      <fieldset>
        <legend>Cover image</legend>
        <div className="cover-picks">
          {covers.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={coverOf(form) === c}
              onClick={() => patch({ imageUrl: '/images/events/' + c + '.jpg' })}
            >
              <img src={'/images/events/' + c + '.jpg'} alt="" />
              {coverOf(form) === c && <Check />}
            </button>
          ))}
        </div>
      </fieldset>
      <h2>Event operations</h2>
      <div className="form-duo">
        <label>
          Expected crowd
          <select
            value={form.expectedCrowd}
            onChange={(e) => {
              const level = e.target.value as ExpectedCrowd;
              patch({ expectedCrowd: level, crowdMultiplier: levels[level] });
            }}
          >
            {Object.keys(levels).map((k) => (
              <option key={k} value={k}>
                {k.replace('-', ' ')}
              </option>
            ))}
          </select>
        </label>
        <label>
          Crowd multiplier
          <input
            type="number"
            required
            step="0.1"
            min="0.5"
            max="4"
            value={form.crowdMultiplier || ''}
            onChange={(e) => patch({ crowdMultiplier: +e.target.value })}
          />
        </label>
        <label>
          Volunteers needed
          <input
            required
            type="number"
            min={0}
            max={999}
            value={needed}
            onChange={(e) => patch({ volunteersNeeded: +e.target.value })}
          />
        </label>
        <label>
          Volunteers assigned
          <input
            required
            type="number"
            min={0}
            max={needed}
            value={assigned}
            onChange={(e) => patch({ volunteersAssigned: +e.target.value })}
          />
        </label>
      </div>
      {assigned > needed && <p role="alert">Assigned volunteers exceed the number needed.</p>}
      <label className="confirm-plan">
        <input
          type="checkbox"
          checked={!!form.specialTimings}
          onChange={(e) =>
            patch({
              specialTimings: e.target.checked ? { open: '05:30', close: '21:00' } : undefined,
            })
          }
        />
        Special temple hours
      </label>
      {form.specialTimings && (
        <div className="form-duo">
          {(['open', 'close'] as const).map((k) => (
            <label key={k}>
              {k === 'open' ? 'Opening' : 'Closing'} time
              <input
                type="time"
                required
                value={form.specialTimings![k]}
                onChange={(e) =>
                  patch({ specialTimings: { ...form.specialTimings!, [k]: e.target.value } })
                }
              />
            </label>
          ))}
        </div>
      )}
      <div className="fest-actions form-save">
        <button type="button" className="fest-btn" onClick={close}>
          Cancel
        </button>
        <button className="fest-btn primary">
          <Check />
          Save event
        </button>
      </div>
    </form>
  );
}
