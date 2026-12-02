# 1. Backend structure — one folder per model, one controller file per request

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 1. Backend structure — one folder per model, one controller file per request

Every HTTP request/action is its **own invokable controller**, grouped in **one folder per model**. Requests, Actions, Data and Resources use the same folder-per-model layout.

```
Modules/Admin/app/Http/Controllers/Lot/    ListLotsController CreateLotController StoreLotController ShowLotController
                                           EditLotController UpdateLotController DeleteLotController   (+ domain verbs: CloseLotController…)
Modules/Admin/app/Http/Requests/Lot/       StoreLotRequest  UpdateLotRequest          (->toData() returns the DTO; NOT ->data(), that's Laravel's)
Modules/Admin/app/Data/Lot/                StoreLotData  UpdateLotData                (typed DTOs, extend App\Data\Data)
Modules/Admin/app/Actions/Lot/             StoreLotAction UpdateLotAction DeleteLotAction NotifyLotAdminsAction …
Modules/Admin/app/Http/Resources/Lot/LotResource.php      app/Models/Lot.php   (model, migration, factory, seeder: core)
app/Actions/Audit/RecordAuditAction.php                                       (shared audit trail)
config/permissions.php            (registry: model → permissions; `make:feature` adds the model, RolesAndPermissionsSeeder creates them)
Modules/Admin/routes/admin/lots.php   (one route file per model, auto-loaded by Modules/Admin/routes/admin.php)
app/Http/Controllers/Validation/Lot/CheckLotTitleController.php + app/Http/Requests/Validation/Lot/…  + routes/validation/lots.php   (validation API, §6)
database/{migrations,factories,seeders}   Modules/Admin/tests/Feature/Lot/{Verb}{Model}Test.php
Modules/Admin/resources/js/pages/lots/{index,show,trash,create,edit}/index.tsx   (one FOLDER per page; create/ and edit/ also hold their OWN form.tsx + rules.ts, trash/ its actions.tsx; row type in lots/types/lot.ts)
```

### Naming (one scheme, no exceptions)
| Thing | Pattern | Example |
|---|---|---|
| Controller | `{Verb}{Model}Controller` (list: `List{Models}Controller`), only `__invoke` | `StoreLotController`, `ListLotsController` |
| Verbs | `List Create Store Show Edit Update Delete` + domain verbs (`Close`, `Approve`, `PlaceBid`…); never `Handle/Manage/Process/Do` | |
| Form Request | `{Verb}{Model}Request` | `StoreLotRequest` |
| DTO | `{Verb}{Model}Data`, `final`, extends `App\Data\Data` | `StoreLotData` |
| Action | `{Verb}{Model}Action`, one public `handle()` | `CloseLotAction` |
| Resource | `{Model}Resource` | |
| Permission | `{models_snake}.{verb}` — one per request | `lot_items.store`, `lot_items.close` |
| Policy | only for row-level rules (owner, status…): `{Model}Policy` — optional, on top of the permission | |
| Route name / URI | `admin.{models_snake}.{verb}` (`list create store show edit update delete`) / `/admin/{models-kebab}` | `admin.lot_items.store`, `/admin/lot-items` |
| Inertia page | `{models-kebab}/{index|create|show|edit}` | `lot-items/index` |
| Test | `{Verb}{Model}Test` mirroring the controller | `StoreLotTest` |

### Controllers are thin
Validate (Form Request → `toData()`) → authorize (**its own permission via `can:{models}.{verb}` on the route** — §5) → call Actions → return `Inertia::render()` / redirect with `->with('success', …)`. No business logic, no try/catch (see §3). Pass pages a **Resource**, never a raw model. Routes live in the module's `Modules/{Model}/routes/admin.php`; the group already applies `auth`, `admin` (needs `users.is_admin`), `idempotent` and the `admin.` name prefix.
