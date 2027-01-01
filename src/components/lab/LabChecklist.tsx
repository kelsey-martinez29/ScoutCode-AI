import { Lock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/AppHeader";
import { SaveLabel, type SaveState } from "@/hooks/use-autosave";
import { AI_LAB_NOTE, LAB_NOTES_PROMPT } from "@/lib/curriculum/starters";
import type { ResponseStatus } from "@/lib/curriculum/modules";

const STATUS_TEXT = {
  draft: "Draft",
  submitted: "Sent for review",
  returned: "Needs revision",
  approved: "Approved",
} as const;

export function LabChecklist({
  plan,
  demonstrate,
  samples,
  notes,
  onNotes,
  notesState,
  explainPrompt,
  explain,
  explainStatus,
  explainNote,
  onExplain,
  onSubmitExplain,
  explainState,
  showExplain = true,
}: {
  plan: string;
  demonstrate: string;
  samples: string[];
  notes: string;
  onNotes: (value: string) => void;
  notesState: SaveState;
  explainPrompt: string;
  explain: string;
  explainStatus: ResponseStatus;
  explainNote: string | null;
  onExplain: (value: string) => void;
  onSubmitExplain: () => void;
  explainState: SaveState;
  showExplain?: boolean;
}) {
  const locked = explainStatus === "approved";
  return (
    <div className="space-y-4">
      <ol className="card-paper space-y-4 p-5">
        <li>
          <p className="font-display font-bold">1. Plan</p>
          <p className="text-sm text-muted-foreground">{plan}</p>
        </li>
        <li>
          <p className="font-display font-bold">2. Write or modify</p>
          <p className="text-sm text-muted-foreground">
            Start from the starter or write your own program in the editor.
          </p>
        </li>
        <li>
          <p className="font-display font-bold">3. Debug</p>
          <p className="text-sm text-muted-foreground">
            Load the buggy version, run it, and record what you expected, what happened, what you
            changed, and whether it worked.
          </p>
        </li>
        <li>
          <p className="font-display font-bold">4. Demonstrate</p>
          <p className="text-sm text-muted-foreground">{demonstrate}</p>
        </li>
        <li>
          <p className="font-display font-bold">5. Explain</p>
          <p className="text-sm text-muted-foreground">
            Describe how the program processes input, makes decisions, and produces output. That
            explanation is saved with your Module 5 workbook answers.
          </p>
        </li>
      </ol>
      <div className="card-paper p-5">
        <label htmlFor="lab-notes" className="mb-2 block font-display text-lg font-bold">
          {LAB_NOTES_PROMPT}
        </label>
        <Textarea
          id="lab-notes"
          rows={8}
          value={notes}
          onChange={(event) => onNotes(event.target.value)}
          className="text-base"
          maxLength={8000}
        />
        <div className="mt-2">
          <SaveLabel state={notesState} />
        </div>
      </div>
      {showExplain && (
        <div className="card-paper p-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="lab-explain" className="font-display text-lg font-bold">
              {explainPrompt}
            </label>
            <StatusPill status={explainStatus} label={STATUS_TEXT[explainStatus]} />
          </div>
          {explainStatus === "returned" && explainNote && (
            <p className="mb-3 rounded-xl bg-amber-soft p-3 text-sm text-amber-foreground">
              <strong>Counselor note:</strong> {explainNote}
            </p>
          )}
          <Textarea
            id="lab-explain"
            rows={5}
            value={explain}
            onChange={(event) => onExplain(event.target.value)}
            disabled={locked}
            maxLength={8000}
            className="text-base"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            {locked ? (
              <span className="flex items-center gap-2 text-sm text-forest">
                <Lock className="size-4" /> Approved by your counselor
              </span>
            ) : (
              <SaveLabel state={explainState} />
            )}
            {!locked && (
              <Button
                variant="forest"
                onClick={onSubmitExplain}
                disabled={explain.trim().length < 3 || explainStatus === "submitted"}
              >
                <Send /> {explainStatus === "submitted" ? "Sent for review" : "Send explanation"}
              </Button>
            )}
          </div>
        </div>
      )}
      <details className="card-paper p-5">
        <summary className="cursor-pointer font-display font-bold">Sample results to try</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          {samples.map((sample) => (
            <li key={sample}>{sample}</li>
          ))}
        </ul>
      </details>
      <p className="rounded-xl bg-forest-soft p-4 text-sm">{AI_LAB_NOTE}</p>
      <p className="rounded-xl bg-muted p-4 text-sm">
        Your counselor checks off the demonstration in person. Saving here does not mark it
        complete.
      </p>
    </div>
  );
}
