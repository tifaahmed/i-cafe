/**
 * A thin layer over the SQLite that ships inside Node (node:sqlite). No native module to install,
 * so it also runs on hosts with an old glibc. It keeps the few better-sqlite3 behaviours the app
 * relies on: plain-object rows, extra named parameters ignored, missing ones refused, transaction().
 */
type RawStatement = {
  run(...p: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  get(...p: unknown[]): object | undefined;
  all(...p: unknown[]): object[];
};
type RawDatabase = { exec(sql: string): void; prepare(sql: string): RawStatement; close(): void };

export type Statement = {
  run(...p: unknown[]): { changes: number; lastInsertRowid: number | bigint };
  get(...p: unknown[]): unknown;
  all(...p: unknown[]): unknown[];
};

const isNamed = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v);

function load(): new (file: string, options?: { readOnly?: boolean }) => RawDatabase {
  // getBuiltinModule keeps the bundler (webpack or Turbopack) out of it.
  const get = (process as unknown as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
  const mod = get?.call(process, "node:sqlite") as { DatabaseSync?: new (file: string) => RawDatabase } | undefined;
  if (!mod?.DatabaseSync) throw new Error(`node:sqlite is not available: Node 22.13 or newer is required (running ${process.version})`);
  return mod.DatabaseSync;
}

export class Database {
  private raw: RawDatabase;
  private depth = 0;

  constructor(file: string, options: { readOnly?: boolean } = {}) {
    const DatabaseSync = load();
    this.raw = new DatabaseSync(file, { readOnly: !!options.readOnly });
  }

  exec(sql: string) { this.raw.exec(sql); }
  pragma(statement: string) { this.raw.exec(`PRAGMA ${statement}`); }
  close() { this.raw.close(); }

  prepare(sql: string): Statement {
    const st = this.raw.prepare(sql);
    const names = [...new Set([...sql.matchAll(/[@$:]([A-Za-z_]\w*)/g)].map((m) => m[1]))];
    const bind = (params: unknown[]) => {
      if (params.length !== 1 || !isNamed(params[0])) return params.flat().map((v) => v ?? null);
      const given = params[0];
      // Only names written as @name in this statement are passed on; text such as '10:30' is not a parameter.
      const used = names.filter((n) => sql.includes("@" + n) || n in given);
      for (const n of used) if (!(n in given)) throw new RangeError(`Missing named parameter "${n}"`);
      return [Object.fromEntries(used.map((n) => [n, given[n] ?? null]))];
    };
    const plain = (row: object | undefined) => (row ? { ...row } : undefined);
    return {
      run: (...p) => { const r = st.run(...bind(p)); return { changes: Number(r.changes), lastInsertRowid: r.lastInsertRowid }; },
      get: (...p) => plain(st.get(...bind(p))),
      all: (...p) => st.all(...bind(p)).map((r) => ({ ...r })),
    };
  }

  /** Returns a function that runs fn atomically. The write lock is taken at the start; nested calls use savepoints. */
  transaction<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
    return (...args: A) => {
      const level = this.depth;
      this.raw.exec(level ? `SAVEPOINT t${level}` : "BEGIN IMMEDIATE");
      this.depth++;
      try {
        const result = fn(...args);
        this.raw.exec(level ? `RELEASE t${level}` : "COMMIT");
        return result;
      } catch (e) {
        try { this.raw.exec(level ? `ROLLBACK TO t${level}; RELEASE t${level}` : "ROLLBACK"); } catch { /* SQLite already rolled back */ }
        throw e;
      } finally {
        this.depth--;
      }
    };
  }
}
