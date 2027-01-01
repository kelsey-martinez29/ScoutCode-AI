import { ConsoleLab } from "@/components/lab/ConsoleLab";
import type { JavaScriptLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

export function JavaScriptLab({
  meta,
  code,
  notes,
  onCode,
  onNotes,
  notesState,
  explain,
  explainStatus,
  explainNote,
  onExplain,
  onSubmitExplain,
  explainState,
  explainPrompt,
  banner,
}: {
  meta: JavaScriptLabMeta;
  code: string;
  notes: string;
  onCode: (code: string) => void;
  onNotes: (notes: string) => void;
  notesState: SaveState;
  explain: string;
  explainStatus: ResponseStatus;
  explainNote: string | null;
  onExplain: (value: string) => void;
  onSubmitExplain: () => void;
  explainState: SaveState;
  explainPrompt: string;
  banner?: string | null;
}) {
  return (
    <ConsoleLab
      meta={meta}
      code={code}
      notes={notes}
      onCode={onCode}
      onNotes={onNotes}
      notesState={notesState}
      explain={explain}
      explainStatus={explainStatus}
      explainNote={explainNote}
      onExplain={onExplain}
      onSubmitExplain={onSubmitExplain}
      explainState={explainState}
      explainPrompt={explainPrompt}
      createWorker={() =>
        new Worker(new URL("../../workers/javascript.worker.ts", import.meta.url), {
          type: "module",
        })
      }
      editorId="javascript-editor"
      resetConfirm="Replace your JavaScript program with the trail-snack starter?"
      buggyConfirm="Load the roll-call program with two planted bugs? Your current program will be replaced in the editor."
      loadingMessage="Starting JavaScript in this browser."
      plan="Write what the program must do, then pseudocode for the input (miles or a roll-call count), the decisions (if / else if / else), and the output (a snack plan or a roll-call sentence)."
      demonstrate="Run the program live for your counselor with at least two inputs that take different paths, such as a short hike and a long hike."
      banner={banner ?? null}
    />
  );
}
