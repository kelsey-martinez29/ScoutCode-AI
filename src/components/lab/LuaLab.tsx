import { ConsoleLab } from "@/components/lab/ConsoleLab";
import type { LuaLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

export function LuaLab({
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
  meta: LuaLabMeta;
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
        new Worker(new URL("../../workers/lua.worker.ts", import.meta.url), { type: "module" })
      }
      editorId="lua-editor"
      resetConfirm="Replace your Lua program with the lantern-check starter?"
      buggyConfirm="Load the snack-count program with two planted bugs? Your current program will be replaced in the editor."
      loadingMessage="Loading Lua in your browser. The first run reads the runtime from this site."
      plan="Write what the program must do, then pseudocode for the input (hours, battery, or snack counts), the decisions (if / elseif / else), and the output (a lantern plan or a snack check)."
      demonstrate="Run the program live for your counselor with at least two inputs that take different paths, such as a low battery and a full battery."
      banner={banner ?? null}
    />
  );
}
