import { type FormEvent, useState } from "react";
import "./NewProjectForm.css";
import { suggestProjectKey } from "./suggestProjectKey";

interface NewProjectFormProps {
  /** Rejects with a message to show if the project can't be created. */
  onCreate: (name: string, key: string) => Promise<void>;
  /** Left out when there is nothing to go back to. */
  onCancel?: () => void;
}

export function NewProjectForm({ onCreate, onCancel }: NewProjectFormProps) {
  const [name, setName] = useState("");
  // Null until the person types their own key, so the suggestion can follow the name.
  const [typedKey, setTypedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const key = typedKey ?? suggestProjectKey(name);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onCreate(name, key);
    } catch (reason) {
      setError(String(reason));
      setIsSaving(false);
    }
  }

  return (
    <form className="new-project-form" onSubmit={submit}>
      <h1>New project</h1>

      <label>
        Name
        <input
          autoFocus
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>

      <label>
        Key
        <input
          required
          maxLength={10}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="project-key-hint"
          value={key}
          onChange={(event) => setTypedKey(event.target.value.toUpperCase())}
        />
      </label>
      <p id="project-key-hint" className="new-project-form-hint">
        Starts each ticket number, such as {key || "KEY"}-1.
      </p>

      {error && (
        <p className="new-project-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="new-project-form-actions">
        <button type="submit" disabled={isSaving}>
          Create project
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
