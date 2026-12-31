import { useId, useState } from "react";
import { X } from "lucide-react";

/** Type a tag and press Enter or comma; tags already used elsewhere are suggested. */
export default function TagsInput({ value, onChange, suggestions, label = "Tags" }: { value: string[]; onChange: (tags: string[]) => void; suggestions: string[]; label?: string }) {
  const [text, setText] = useState("");
  const listId = useId();
  const add = (raw: string) => {
    const tag = raw.trim().replace(/\s+/g, " ").slice(0, 40);
    if (tag && !value.some((item) => item.toLowerCase() === tag.toLowerCase()) && value.length < 20) onChange([...value, tag]);
    setText("");
  };
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1.5">
        {value.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded-md bg-canvas px-2 py-0.5 text-sm text-ink">
            {tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((item) => item !== tag))} className="text-ink-muted hover:text-ink">
              <X className="size-3.5" aria-hidden />
            </button>
          </span>
        ))}
        <input
          value={text}
          list={listId}
          onChange={(event) => (event.target.value.endsWith(",") ? add(event.target.value.slice(0, -1)) : setText(event.target.value))}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(text);
            } else if (event.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
          placeholder={value.length ? "" : "e.g. Bulk order, Interior"}
          aria-label={label}
          className="min-w-28 flex-1 bg-transparent py-1 text-sm text-ink outline-none"
        />
        <datalist id={listId}>
          {suggestions.filter((tag) => !value.includes(tag)).map((tag) => (
            <option key={tag} value={tag} />
          ))}
        </datalist>
      </div>
    </div>
  );
}
