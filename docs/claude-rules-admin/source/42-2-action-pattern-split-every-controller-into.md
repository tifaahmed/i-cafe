# 2. Action pattern — split every controller into small action files

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 2. Action pattern — split every controller into small action files

One class = one job = one `handle()`. Business logic lives **only** in `app/Actions/{Model}/`. Actions never touch HTTP (no `Request`, Form Request, Inertia) — they take a **Data** object.

| Priority | Meaning | Base class | Runs | On failure |
|---|---|---|---|---|
| **High** | the response depends on it (validate, write DB, charge, place bid) | `App\Actions\Action`; use **`TransactionalAction`** when it writes (`$this->transaction(fn)` → `DB::transaction` inside `attempt`) | synchronously | `attempt()` logs `critical`, throws `ActionFailedException` → central handler (§3) |
| **Low** | the response doesn't depend on it (email, notification, audit, export, cache warm-up, search index) | `App\Actions\QueuedAction` (or **`UniqueQueuedAction`** + `uniqueId()` when it must never run twice at once, e.g. settling an auction) | **queued on the `low` queue**: `SomeAction::dispatch(...)` | `attempt()` logs `warning` + rethrows → Laravel retries (3 tries, backoff 10s/60s/5m); `failed()` logs `critical`; listener `AlertOnFailedJob` logs + emails `ALERT_EMAIL`. Never breaks the request |

If the user would notice it missing from the response → High; otherwise Low (queued). Every action owns its try/catch via `$this->attempt(fn () => …, ['context' => …])`.

### Vertical vs horizontal queues (low-priority actions)
- **Vertical (sequential)** — step B needs step A: `QueuedAction::vertical([new A($lot), new B($lot)])->dispatch()` (a chain; if one fails the rest don't run).
- **Horizontal (parallel)** — independent actions: `QueuedAction::horizontal([new A($lot), new B($lot)])->then(...)->dispatch()` (a batch; fans out over all free workers; one failure doesn't stop others). Scale with more workers.
- Group dependent actions into chains, run independent groups horizontally; both on `low`. Worker: `php artisan queue:work --queue=default,low` (`QUEUE_CONNECTION=database`; without a worker nothing queued runs).

### Audit trail
After every successful write dispatch `RecordAuditAction::dispatch($model, 'created|updated|deleted', $request->user()->id, $changes)` (low, queued). It stores type+key, not the model, so it works for deleted records. Table `audit_logs`.

### Typed inputs
Actions take `{Verb}{Model}Data` (`Data::from($request->validated())`), not arrays. Return typed results (model / void).
