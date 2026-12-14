import CampaignEntry from './CampaignEntry';
import { useState } from 'react';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '@shared/index';
import { covers, total, type Campaign } from '@/lib/campaigns';

export default function CampaignEditor({
  initial,
  save,
  cancel,
}: {
  initial: Campaign;
  save: (c: Campaign) => void;
  cancel: () => void;
}) {
  const [draft, set] = useState(initial);
  const patch = (change: Partial<Campaign>) => set((prev) => ({ ...prev, ...change }));
  const updateActivity = (index: number, field: 'name' | 'time' | 'place', value: string) =>
    patch({
      programme: draft.programme.map((row, i) => (index === i ? { ...row, [field]: value } : row)),
    });
  const updateCost = (index: number, field: 'item' | 'quantity' | 'price', value: string) =>
    patch({
      costs: draft.costs.map((row, i) =>
        index === i ? { ...row, [field]: field === 'item' ? value : Number(value) } : row,
      ),
    });
  const dirty = draft !== initial;
  function exit() {
    if (!dirty || window.confirm('Discard your unsaved campaign changes?')) cancel();
  }
  return (
    <form
      className="festival editor"
      onSubmit={(e) => {
        e.preventDefault();
        save({
          ...draft,
          entry: draft.entry.trim(),
          name: draft.name.trim(),
          tamil: draft.tamil.trim(),
          programme: [...draft.programme].sort((a, b) => a.time.localeCompare(b.time)),
        });
      }}
    >
      <header className="fest-head editor-head">
        <div>
          <button type="button" className="back" onClick={exit}>
            <ArrowLeft /> Campaigns
          </button>
          <h1>{initial.name || 'New campaign'}</h1>
        </div>
        <div className="fest-actions">
          <button type="button" className="fest-btn" onClick={exit}>
            Cancel
          </button>
          <button className="fest-btn primary">
            <Check />
            Save campaign
          </button>
        </div>
      </header>
      <nav className="editor-steps">
        {['Festival details', 'Programme', 'Budget'].map((label, i) => (
          <button
            type="button"
            key={label}
            onClick={() =>
              document.getElementById('edit-' + i)?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            {i + 1}. {label}
          </button>
        ))}
        <strong>{formatINR(total(draft))}</strong>
      </nav>
      <section id="edit-0" className="fest-box">
        <h2>Festival details</h2>
        <div className="fest-fields">
          <label>
            Festival name
            <input
              required
              pattern=".*\S.*"
              maxLength={90}
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
          <label>
            Tamil name (optional)
            <input value={draft.tamil} onChange={(e) => patch({ tamil: e.target.value })} />
          </label>
          <label>
            Festival date
            <input
              type="date"
              required
              value={draft.date}
              onChange={(e) => patch({ date: e.target.value })}
            />
          </label>
        </div>
        <label>
          Announcement
          <textarea
            required
            rows={3}
            maxLength={900}
            placeholder="Invite devotees and explain what is planned"
            value={draft.message}
            onChange={(e) => patch({ message: e.target.value })}
          />
        </label>
        <CampaignEntry
          campaign={draft}
          onNotes={(entry) => patch({ entry })}
          onChange={(entryOptions) => patch({ entryOptions })}
        />
        <fieldset>
          <legend>Cover image</legend>
          <div className="cover-picks">
            {covers.map((image) => (
              <button
                type="button"
                aria-label={image}
                title={image}
                key={image}
                aria-pressed={draft.cover === image}
                onClick={() => patch({ cover: image })}
              >
                <img src={'/images/events/' + image + '.jpg'} alt="" />
                {draft.cover === image && <Check />}
              </button>
            ))}
          </div>
        </fieldset>
        {initial.sample && (
          <label className="confirm-plan">
            <input
              type="checkbox"
              checked={!draft.sample}
              onChange={(e) => patch({ sample: !e.target.checked })}
            />
            I have confirmed the date, programme and estimates. Remove the sample label on save.
          </label>
        )}
      </section>
      <section id="edit-1" className="fest-box">
        <h2>Festival programme</h2>
        <p>Activities will appear in time order. All times are in IST.</p>
        {draft.programme.map((row, i) => (
          <div className="plan-row" key={i}>
            <label>
              Start time
              <input
                type="time"
                required
                value={row.time}
                onChange={(e) => updateActivity(i, 'time', e.target.value)}
              />
            </label>
            <label>
              Activity
              <input
                required
                pattern=".*\S.*"
                value={row.name}
                onChange={(e) => updateActivity(i, 'name', e.target.value)}
              />
            </label>
            <label>
              Location
              <input
                required
                pattern=".*\S.*"
                value={row.place}
                onChange={(e) => updateActivity(i, 'place', e.target.value)}
              />
            </label>
            <button
              className="remove"
              type="button"
              aria-label={'Remove activity ' + (i + 1)}
              disabled={draft.programme.length === 1}
              onClick={() => patch({ programme: draft.programme.filter((_, j) => j !== i) })}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="fest-btn"
          onClick={() =>
            patch({ programme: [...draft.programme, { time: '', name: '', place: '' }] })
          }
        >
          <Plus />
          Add activity
        </button>
      </section>
      <section id="edit-2" className="fest-box">
        <h2>Estimated costs</h2>
        <p>Enter quantities and unit prices in whole rupees.</p>
        {draft.costs.map((row, i) => (
          <div className="cost-row" key={i}>
            <label>
              Expense
              <input
                required
                pattern=".*\S.*"
                value={row.item}
                onChange={(e) => updateCost(i, 'item', e.target.value)}
              />
            </label>
            <label>
              Quantity
              <input
                required
                min={1}
                max={100000}
                type="number"
                value={row.quantity || ''}
                onChange={(e) => updateCost(i, 'quantity', e.target.value)}
              />
            </label>
            <label>
              Unit price (₹)
              <input
                type="number"
                min={0}
                max={10000000}
                value={row.price || ''}
                placeholder="0"
                onChange={(e) => updateCost(i, 'price', e.target.value)}
              />
            </label>
            <b>{formatINR(row.quantity * row.price)}</b>
            <button
              className="remove"
              type="button"
              aria-label={'Remove expense ' + (i + 1)}
              disabled={draft.costs.length === 1}
              onClick={() => patch({ costs: draft.costs.filter((_, j) => j !== i) })}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="fest-btn"
          onClick={() => patch({ costs: [...draft.costs, { item: '', quantity: 1, price: 0 }] })}
        >
          <Plus />
          Add expense
        </button>
        <div className="fest-summary">
          <label>
            Funds pledged (₹)
            <input
              type="number"
              min="0"
              max="999999999"
              placeholder="0"
              value={draft.pledged || ''}
              onChange={(e) => patch({ pledged: Number(e.target.value) })}
            />
          </label>
          <div>
            Estimated total<strong>{formatINR(total(draft))}</strong>
          </div>
          <div>
            {draft.pledged > total(draft) ? 'Surplus' : 'Still needed'}
            <strong>{formatINR(Math.abs(total(draft) - draft.pledged))}</strong>
          </div>
        </div>
      </section>
      <div className="fest-actions justify-end">
        <button type="button" className="fest-btn" onClick={exit}>
          Cancel
        </button>
        <button className="fest-btn primary">
          <Check />
          Save campaign
        </button>
      </div>
    </form>
  );
}
