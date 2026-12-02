# «Reset everything» button in the dashboard (owner rule 2026-12-02)

Owner: a button in the admin that clears the cache, downloads the data again, restarts the server and removes cookies, «so I never get stuck on old code».

1. Header icon, top admin only, with a confirmation that lists the steps.
2. Steps: clear what the browser keeps for the site (IndexedDB table copies, localStorage, sessionStorage, Cache API, service workers, cookies) → sign out (clears the httpOnly session cookie) → restart the server **when it can** → open the sign-in; every table then downloads fresh.
3. Restart is development only: the dev command is a small supervisor that restarts the server when the button writes a request file. In production the dialog says it is unavailable; nothing is restarted.
4. The action is written to the activity log; same-origin only; unsaved edits are lost (the dialog says so); server data is never touched.
