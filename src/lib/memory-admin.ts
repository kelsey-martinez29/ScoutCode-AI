type Row = Record<string, unknown>;

export function createMemoryAdmin(seed?: {
  counselors?: Row[];
  scouts?: Row[];
  login_attempts?: Row[];
}) {
  const tables: Record<string, Row[]> = {
    counselors: [...(seed?.counselors ?? [])],
    scouts: [...(seed?.scouts ?? [])],
    login_attempts: [...(seed?.login_attempts ?? [])],
    user_roles: [],
    responses: [],
    signoffs: [],
  };
  const passwords = new Map<string, string>();

  function matches(row: Row, filters: [string, unknown][]) {
    return filters.every(([key, value]) => row[key] === value);
  }

  function from(table: string) {
    const filters: [string, unknown][] = [];
    let mode: "select" | "insert" | "update" | "delete" = "select";
    let payload: Row | Row[] | null = null;
    let countHead = false;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const api: any = {
      select(_cols?: string, opts?: { count?: string; head?: boolean }) {
        mode = "select";
        countHead = Boolean(opts?.head);
        return api;
      },
      insert(values: Row | Row[]) {
        mode = "insert";
        payload = values;
        return api;
      },
      update(values: Row) {
        mode = "update";
        payload = values;
        return api;
      },
      delete() {
        mode = "delete";
        return api;
      },
      eq(key: string, value: unknown) {
        filters.push([key, value]);
        return api;
      },
      gte() {
        return api;
      },
      is() {
        return api;
      },
      order() {
        return api;
      },
      async maybeSingle() {
        const rows = tables[table]!.filter((row) => matches(row, filters));
        return { data: rows[0] ?? null, error: null };
      },
      then(resolve: (value: unknown) => unknown) {
        if (mode === "insert") {
          const rows = Array.isArray(payload) ? payload : [payload!];
          tables[table]!.push(...rows);
          return Promise.resolve(resolve({ data: rows, error: null }));
        }
        if (mode === "update") {
          for (const row of tables[table]!) {
            if (matches(row, filters)) Object.assign(row, payload);
          }
          return Promise.resolve(resolve({ data: null, error: null }));
        }
        if (mode === "delete") {
          tables[table] = tables[table]!.filter((row) => !matches(row, filters));
          return Promise.resolve(resolve({ data: null, error: null }));
        }
        const rows = tables[table]!.filter((row) => matches(row, filters));
        if (countHead)
          return Promise.resolve(resolve({ count: rows.length, error: null, data: null }));
        return Promise.resolve(resolve({ data: rows, error: null }));
      },
    };
    return api;
  }

  return {
    tables,
    passwords,
    from,
    auth: {
      admin: {
        async createUser() {
          const id = crypto.randomUUID();
          return { data: { user: { id } }, error: null };
        },
        async deleteUser(id: string) {
          passwords.delete(id);
          return { error: null };
        },
        async updateUserById(id: string, args: { password?: string }) {
          if (args.password) passwords.set(id, args.password);
          return { error: null };
        },
      },
    },
  };
}
