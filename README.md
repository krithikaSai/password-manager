# Secure Password Management Tool

This application is a secure, organisation-level password manager built with React, Vite, and Supabase. Passwords are encrypted client-side using AES encryption before being stored, meaning even the database never sees plaintext credentials. Access is governed by a role-based system with full audit logging.

---

## Tech Stack

- **Frontend:** React 19, Vite 7
- **Backend & Auth:** Supabase (PostgreSQL + Row Level Security)
- **Encryption:** CryptoJS (AES)
- **Icons:** Lucide React

---

## Roles & Permissions

This application uses three roles. Every new sign-up defaults to **Viewer**.

### 👁️ Viewer
This is the base role which can browse and use stored credentials but cannot modify anything.

| Permission | Access |
|---|---|
| View all stored credentials | ✅ |
| Copy passwords to clipboard | ✅ |
| Add new credentials | ❌ |
| Delete credentials | ❌ |
| View audit logs | ❌ |
| Manage team members | ❌ |
| Export backup | ❌ |

---

### 🛡️ Admin
Can manage the vault but cannot manage users or export data.

| Permission | Access |
|---|---|
| View all stored credentials | ✅ |
| Copy passwords to clipboard | ✅ |
| Add new credentials | ✅ |
| Delete credentials | ✅ |
| View audit logs | ✅ |
| Manage team members | ❌ |
| Export backup | ❌ |

---

### 👑 Owner
Full access. There should only be one Owner per organisation.

| Permission | Access |
|---|---|
| View all stored credentials | ✅ |
| Copy passwords to clipboard | ✅ |
| Add new credentials | ✅ |
| Delete credentials | ✅ |
| View audit logs | ✅ |
| Manage team members | ✅ |
| Promote / demote user roles | ✅ |
| Remove users | ✅ |
| Export backup (CSV) | ✅ |

---

## Audit Logs

Every sensitive action is recorded in the audit log, visible to Admins and Owners. The following actions are tracked:

- `CREATED_SECRET` — a new credential was added
- `DELETED_SECRET` — a credential was removed
- `COPIED_PASSWORD` — a password was copied to clipboard

Each log entry records the user ID, the action, the affected service label, and a timestamp.

---

## Getting Started

### Prerequisites
- Node.js 20+
- A Supabase project

### Installation

```bash
git clone https://github.com/krithikaSai/password-manager.git
cd password-manager
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_MASTER_KEY=your-secret-encryption-key
```

> ⚠️ **Important:** `VITE_MASTER_KEY` is used to encrypt and decrypt all passwords. If you change it, existing encrypted passwords will no longer be decryptable. Keep it safe and never commit it to version control.

### Supabase Setup

Run the following in your Supabase SQL Editor in order:

**1. Profiles table**
```sql
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text not null,
  role text not null default 'viewer' check (role in ('viewer', 'admin', 'owner'))
);
```

**2. Auto-create profile on sign up**
```sql
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, role)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    coalesce(new.raw_user_meta_data->>'role', 'viewer')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

**3. Secrets table**
```sql
create table public.secrets (
  id uuid default gen_random_uuid() primary key,
  label text not null,
  encrypted_password text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
```

**4. Audit logs table**
```sql
create table public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_label text,
  created_at timestamptz default now()
);
```

**5. Enable Row Level Security**
```sql
alter table public.profiles enable row level security;
alter table public.secrets enable row level security;
alter table public.audit_logs enable row level security;
```

**6. RLS Policies — profiles**
```sql
create policy "Authenticated users can read profiles"
  on public.profiles for select to authenticated using (true);

create policy "Owners can update roles"
  on public.profiles for update to authenticated
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'owner'
  ));

create policy "Owners can delete profiles"
  on public.profiles for delete to authenticated
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'owner'
  ));
```

**7. RLS Policies — secrets**
```sql
create policy "Authenticated users can read secrets"
  on public.secrets for select to authenticated using (true);

create policy "Admins and owners can insert secrets"
  on public.secrets for insert to authenticated
  with check (exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin', 'owner')
  ));

create policy "Admins and owners can delete secrets"
  on public.secrets for delete to authenticated
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin', 'owner')
  ));
```

**8. RLS Policies — audit_logs**
```sql
create policy "Admins and owners can read audit logs"
  on public.audit_logs for select to authenticated
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin', 'owner')
  ));

create policy "Authenticated users can insert audit logs"
  on public.audit_logs for insert to authenticated
  with check (auth.uid() = user_id);
```

### Running the App

```bash
npm run dev
```

### Setting Up the First Owner

1. Sign up through the app normally
2. In your Supabase dashboard, go to **Table Editor → profiles**
3. Find your row and set `role` to `owner` and fill in your `username`
4. Sign out and back in — you now have full Owner access

