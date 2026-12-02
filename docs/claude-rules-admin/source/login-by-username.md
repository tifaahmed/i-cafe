# Sign in by username or e-mail (user rule 2026-11-10, EVERY dashboard and door)

**Owner's words:** «I know that logging in can normally be done with the user name.»

1. **Every sign-in box takes an e-mail OR a username** — the dashboard (`/admin/login`) and every door (`/{prefix}/login`): one box, still named `email` in the form and the request, labelled «Email or username», `autoComplete="username"`, no `type="email"`. `Modules/Admin/app/Http/Requests/Auth/LoginRequest` (the ONE request all of them use) picks the column: a value with `@` is an e-mail, anything else a username (compared lowercase). All other checks stay (blocked account, the door's `{door}.access`, throttle, the same «credentials do not match» message). Forgot-password stays e-mail based.
2. **Every person has a username** — `users.username` (unique, nullable column, `[a-z0-9._-]{2,40}`, `App\Support\Usernames::PATTERN`). A new user gets one made from the e-mail by the `creating` hook of `User` (`mostafa@x.com` → `mostafa`, then `mostafa-2`…); `php artisan users:fill-usernames` fills the existing ones (idempotent). An admin can set/change it in the user's create/edit form (validated unique + pattern in both Form Requests, front and back).
3. **A new sign-in screen** (a new door, a client area…) must use the same request and the same box wording; a new account list (demo accounts, `config/demo.php`, the accounts file given to the owner) shows the username next to the e-mail.
4. Tests: `tests/Feature/Auth/LoginByUsernameTest`.
