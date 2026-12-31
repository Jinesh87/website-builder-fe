import { useState } from "react";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";

type Props = {
  label: string;
  value: string;
  onChange: (team: string) => void;
  /** Teams the company uses already. */
  teams: string[];
  description?: string;
  error?: string;
  isDisabled?: boolean;
};

const NEW = "__new__";
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Pick a team from the ones already used, or type a new one. */
export default function TeamSelect({ label, value, onChange, teams, description, error, isDisabled }: Props) {
  const [typing, setTyping] = useState(false);
  if (typing) {
    return (
      <div>
        <TextInput label={label} name="team" value={value} onChange={onChange} placeholder="New team name, e.g. Design" description={description} error={error} isDisabled={isDisabled} autoFocus />
        <button
          type="button"
          className="mt-1 text-xs font-medium text-ed-accent hover:underline"
          onClick={() => {
            onChange("");
            setTyping(false);
          }}
        >
          Choose from the list
        </button>
      </div>
    );
  }
  const known = teams.find((team) => same(team, value));
  const options = [
    { value: "", label: "No team" },
    ...teams.map((team) => ({ value: team, label: team })),
    ...(value && !known ? [{ value, label: value }] : []),
    { value: NEW, label: "+ New team" },
  ];
  return (
    <div>
      <SelectInput
        label={label}
        value={known ?? value}
        options={options}
        error={error}
        isDisabled={isDisabled}
        onChange={(team) => {
          if (team === NEW) {
            onChange("");
            setTyping(true);
          } else onChange(team);
        }}
      />
      {description && <p className="mt-1 text-xs text-ink-muted">{description}</p>}
    </div>
  );
}
