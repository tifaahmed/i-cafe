// Additive migrations only (CREATE TABLE / ADD COLUMN). Never DROP — see the owner's no-delete rule.
export const migrations: { id: string; sql: string }[] = [
  {
    id: "001_core",
    sql: `
      CREATE TABLE ext_products (
        id INTEGER PRIMARY KEY,            -- id in ibusiness_medical
        slug TEXT NOT NULL,
        data TEXT NOT NULL,                -- full JSON as sent (name/description are {ar,en})
        image_local TEXT,                  -- file under data/media
        gallery_local TEXT,                -- JSON array of local files
        remote_updated_at TEXT,
        fetched_at TEXT NOT NULL,
        removed_at TEXT                    -- no longer ticked "Show on iCafe" / deleted upstream (kept, hidden)
      );
      CREATE INDEX ext_products_slug ON ext_products(slug);
      CREATE TABLE ext_offers (
        id INTEGER PRIMARY KEY,
        slug TEXT NOT NULL,
        data TEXT NOT NULL,
        image_local TEXT,
        remote_updated_at TEXT,
        fetched_at TEXT NOT NULL,
        removed_at TEXT
      );
      CREATE TABLE ext_sync_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,                -- products | offers | all
        source TEXT NOT NULL,              -- daily | button | webhook | startup | edit
        ok INTEGER NOT NULL,
        count INTEGER,
        changed INTEGER,
        error TEXT,
        started_at TEXT NOT NULL,
        duration_ms INTEGER
      );
      CREATE TABLE admin_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'editor',   -- super | editor
        created_at TEXT NOT NULL,
        disabled_at TEXT
      );
      CREATE TABLE audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT NOT NULL,
        entity TEXT NOT NULL,
        entity_id TEXT,
        detail TEXT,
        at TEXT NOT NULL
      );
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    id: "002_content",
    sql: `
      CREATE TABLE nav_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        location TEXT NOT NULL,              -- header | footer_shop | footer_help
        parent_id INTEGER REFERENCES nav_links(id),
        label TEXT NOT NULL,
        href TEXT NOT NULL,
        sort INTEGER NOT NULL DEFAULT 0,
        published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE faq_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT NOT NULL, answer TEXT NOT NULL,
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE home_tiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL, text TEXT, href TEXT NOT NULL, image TEXT,
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE service_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL, text TEXT, href TEXT NOT NULL, icon TEXT NOT NULL DEFAULT 'truck',
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '',
        meta_description TEXT,
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
    `,
  },
  {
    id: "003_redirects",
    sql: `
      CREATE TABLE redirects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        from_path TEXT NOT NULL UNIQUE,      -- e.g. /products/espresso
        to_path TEXT NOT NULL,
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
    `,
  },
  {
    id: "004_ext_categories",
    sql: `
      CREATE TABLE ext_categories (
        id INTEGER PRIMARY KEY,            -- product_types.id in ibusiness_medical
        slug TEXT NOT NULL,
        data TEXT NOT NULL,                -- JSON as sent (name is {ar,en})
        image_local TEXT,
        remote_updated_at TEXT,
        fetched_at TEXT NOT NULL,
        removed_at TEXT
      );
    `,
  },
  {
    id: "005_row_authors",
    // who created / last changed a row (shown in the edit page sidebar). Additive only.
    sql: `
      ALTER TABLE nav_links ADD COLUMN created_by INTEGER;
      ALTER TABLE nav_links ADD COLUMN updated_by INTEGER;
      ALTER TABLE faq_items ADD COLUMN created_by INTEGER;
      ALTER TABLE faq_items ADD COLUMN updated_by INTEGER;
      ALTER TABLE home_tiles ADD COLUMN created_by INTEGER;
      ALTER TABLE home_tiles ADD COLUMN updated_by INTEGER;
      ALTER TABLE service_items ADD COLUMN created_by INTEGER;
      ALTER TABLE service_items ADD COLUMN updated_by INTEGER;
      ALTER TABLE pages ADD COLUMN created_by INTEGER;
      ALTER TABLE pages ADD COLUMN updated_by INTEGER;
      ALTER TABLE redirects ADD COLUMN created_by INTEGER;
      ALTER TABLE redirects ADD COLUMN updated_by INTEGER;
    `,
  },
  {
    id: "006_roles_username",
    // roles + permissions + login by username. Additive: the old admin_users.role column stays (read for the migration below).
    sql: `
      ALTER TABLE admin_users ADD COLUMN username TEXT;
      ALTER TABLE admin_users ADD COLUMN last_login_at TEXT;
      ALTER TABLE admin_users ADD COLUMN created_by INTEGER;
      UPDATE admin_users SET username = lower(substr(email, 1, instr(email, '@') - 1)) WHERE username IS NULL;
      CREATE UNIQUE INDEX admin_users_username ON admin_users(username);
      CREATE TABLE roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        is_system INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE role_permissions (
        role_id INTEGER NOT NULL REFERENCES roles(id),
        perm TEXT NOT NULL,
        PRIMARY KEY (role_id, perm)
      );
      CREATE TABLE user_roles (
        user_id INTEGER NOT NULL REFERENCES admin_users(id),
        role_id INTEGER NOT NULL REFERENCES roles(id),
        PRIMARY KEY (user_id, role_id)
      );
    `,
  },
  {
    id: "007_audit_immutable",
    // the audit log can be added to, never changed or emptied (owner rule: "the log is very important")
    sql: `
      ALTER TABLE audit_log ADD COLUMN ip_hash TEXT;
      ALTER TABLE audit_log ADD COLUMN request_id TEXT;
      CREATE INDEX audit_entity ON audit_log(entity, entity_id);
      CREATE TRIGGER audit_log_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END;
      CREATE TRIGGER audit_log_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END;
    `,
  },
  {
    id: "008_error_logs",
    sql: `
      CREATE TABLE error_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fingerprint TEXT NOT NULL UNIQUE,      -- same problem = one row with a count
        source TEXT NOT NULL,                  -- server | browser | action
        message TEXT NOT NULL,
        detail TEXT,                           -- stack / context, secrets already removed
        url TEXT,
        count INTEGER NOT NULL DEFAULT 1,
        first_at TEXT NOT NULL,
        last_at TEXT NOT NULL,
        resolved INTEGER NOT NULL DEFAULT 0,
        resolved_at TEXT,
        resolved_by INTEGER
      );
      CREATE INDEX error_logs_last ON error_logs(last_at);
    `,
  },
  {
    id: "009_ext_orders",
    // read-only copy of the orders ibusiness holds for this site (display only; never edited here)
    sql: `
      CREATE TABLE ext_orders (
        id INTEGER PRIMARY KEY,           -- orders.id in ibusiness
        order_code TEXT NOT NULL,
        data TEXT NOT NULL,
        remote_updated_at TEXT,
        fetched_at TEXT NOT NULL,
        removed_at TEXT
      );
      CREATE INDEX ext_orders_code ON ext_orders(order_code);
    `,
  },
  {
    id: "010_channels_messages_scripts_ui",
    sql: `
      CREATE TABLE contact_channels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,                 -- phone | whatsapp | email | facebook | instagram | tiktok | youtube | x | website | location
        label TEXT NOT NULL,
        value TEXT NOT NULL,                -- number / address / link
        lat TEXT, lng TEXT,                 -- GPS: when both are set the site shows a map for this channel
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, created_by INTEGER, updated_by INTEGER
      );
      CREATE TABLE custom_scripts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        placement TEXT NOT NULL DEFAULT 'head',   -- head | body_end
        code TEXT NOT NULL,
        sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 0,
        deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, created_by INTEGER, updated_by INTEGER
      );
      CREATE TABLE form_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,                 -- newsletter | contact
        name TEXT, email TEXT, phone TEXT, message TEXT,
        status TEXT NOT NULL DEFAULT 'new', -- new | read | done
        ip_hash TEXT,
        created_at TEXT NOT NULL, handled_by INTEGER, handled_at TEXT, deleted_at TEXT
      );
      CREATE TABLE ui_texts (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL, updated_by INTEGER
      );
    `,
  },
];
