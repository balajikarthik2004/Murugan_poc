import { useState } from 'react';
import { Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { formatINR } from '@shared/index';
import { Modal } from '@/components/ui';
import type { Campaign, EntryOption } from '@/lib/campaigns';

const choices = ['Special Darshan', 'VIP Darshan', 'General Darshan'];
type EntryDetails = Pick<Campaign, 'entry' | 'entryOptions'>;
export default function CampaignEntry({
  campaign,
  onChange,
  onNotes,
}: {
  campaign: EntryDetails;
  onChange?: (options: EntryOption[]) => void;
  onNotes?: (notes: string) => void;
}) {
  const options = campaign.entryOptions ?? [];
  const [index, select] = useState<number | null>(null);
  const [kind, choose] = useState('');
  const [custom, rename] = useState('');
  const [fee, price] = useState('');
  const current = index === null ? undefined : options[index];
  const name = kind || custom.trim();
  const exists = (value: string) =>
    options.some((option, i) => i !== index && option.name.toLowerCase() === value.toLowerCase());
  function open(i: number) {
    const option = options[i];
    const type = option
      ? option.name
      : (choices.find((c) => !options.some((row) => row.name === c)) ?? '');
    choose(choices.includes(type) ? type : '');
    rename(choices.includes(type) ? '' : type);
    price(option ? String(option.price) : '');
    select(i);
  }
  return (
    <section className="campaign-entry">
      <header>
        <h2>
          <Ticket />
          Entry
        </h2>
        {onChange && (
          <button type="button" className="fest-btn" onClick={() => open(options.length)}>
            <Plus />
            Add entry
          </button>
        )}
      </header>
      {onNotes ? (
        <label>
          Entry instructions{options.length ? ' (optional)' : ''}
          <textarea
            rows={2}
            required={!options.length}
            placeholder="General entry and participation instructions"
            value={campaign.entry}
            onChange={(e) => onNotes(e.target.value)}
          />
        </label>
      ) : (
        campaign.entry && <p>{campaign.entry}</p>
      )}
      {options.map((option, i) => (
        <div className="darshan-option" key={option.name}>
          <b>{option.name}</b>
          <strong>{option.price ? formatINR(option.price) : 'Free'}</strong>
          {onChange && (
            <button type="button" aria-label={'Edit ' + option.name} onClick={() => open(i)}>
              <Pencil />
            </button>
          )}
        </div>
      ))}
      {onChange && (
        <Modal
          open={index !== null}
          title={current ? 'Edit entry' : 'Add entry'}
          onClose={() => select(null)}
        >
          <form
            className="festival entry-dialog"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!name || exists(name) || index === null) return;
              const updated = [...options];
              updated[index] = { name, price: Number(fee) };
              onChange(updated);
              select(null);
            }}
          >
            <label>
              Entry type
              <select
                value={kind}
                onChange={(e) => {
                  choose(e.target.value);
                  if (!current) price('');
                }}
              >
                {choices.map((c) => (
                  <option key={c} disabled={exists(c)}>
                    {c}
                  </option>
                ))}
                <option value="">Custom entry</option>
              </select>
            </label>
            {!kind && (
              <label>
                Entry name
                <input
                  required
                  maxLength={65}
                  pattern=".*\S.*"
                  value={custom}
                  onChange={(e) => rename(e.target.value)}
                />
              </label>
            )}
            {exists(name) && (
              <p role="alert">This entry already exists. Choose a different name.</p>
            )}
            <label>
              Fee per person (₹)
              <input
                type="number"
                required
                min={0}
                max={999999}
                step={1}
                placeholder="Enter 0 for free entry"
                value={fee}
                onChange={(e) => price(e.target.value)}
              />
            </label>
            <footer>
              {current && (
                <button
                  type="button"
                  className="back danger"
                  disabled={options.length === 1 && !campaign.entry.trim() && !onNotes}
                  onClick={() => {
                    onChange(options.filter((_, i) => i !== index));
                    select(null);
                  }}
                >
                  <Trash2 />
                  Remove
                </button>
              )}
              <button type="button" className="fest-btn" onClick={() => select(null)}>
                Cancel
              </button>
              <button className="fest-btn primary" disabled={exists(name)}>
                Save entry
              </button>
            </footer>
          </form>
        </Modal>
      )}
    </section>
  );
}
