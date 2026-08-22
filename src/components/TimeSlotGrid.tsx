interface TimeSlotGridProps {
  slots: string[];
  selectedSlot: string | null;
  onSelectSlot: (slot: string) => void;
}

export function TimeSlotGrid({ slots, selectedSlot, onSelectSlot }: TimeSlotGridProps) {
  if (slots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-10 text-center">
        <p className="text-sm text-ink-secondary">No times available on this day.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {slots.map((slot) => {
        const isSelected = slot === selectedSlot;
        return (
          <button
            key={slot}
            onClick={() => onSelectSlot(slot)}
            className={`
              rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98]
              ${isSelected
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-border bg-surface text-ink hover:border-ink/20 hover:bg-background'
              }
            `}
          >
            {formatSlotLabel(slot)}
          </button>
        );
      })}
    </div>
  );
}

function formatSlotLabel(slot: string): string {
  const [h, m] = slot.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}
