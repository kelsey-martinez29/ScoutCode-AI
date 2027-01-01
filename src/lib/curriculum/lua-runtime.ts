/** Prelude injected before Scout Lua. input() waits for a line from the lab console. */
export const LUA_WASM_PATH = "/lua/glue.wasm";
export const WASMOON_VERSION = "1.16.0";

export const LUA_PRELUDE = `
function input(prompt)
  local value = __scout_input(prompt == nil and "" or tostring(prompt)):await()
  return value
end
io.read = function()
  return input("")
end
os.execute = nil
os.exit = function()
  error("os.exit is turned off in this lab")
end
io.open = nil
io.popen = nil
dofile = nil
loadfile = nil
`;

export function luaErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  return raw.replace(/^Error:\s*/, "");
}
