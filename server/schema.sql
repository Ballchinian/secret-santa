create table if not exists users (
    id uuid primary key default gen_random_uuid(),
    key_hash text not null unique,
    created_at timestamptz not null default now(),
    last_seen date not null default current_date
);

create table if not exists events (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    name text not null,
    date date not null,
    budget integer,
    currency text not null,
    theme text not null default '',
    location text not null default '',
    drawn_at timestamptz,
    exclusions_ignored text,
    created_at timestamptz not null default now()
);

create table if not exists members (
    id uuid primary key default gen_random_uuid(),
    event_id uuid not null references events on delete cascade,
    user_id uuid not null references users on delete cascade,
    name text not null,
    hints text not null default '',
    is_organiser boolean not null default false,
    gives_to uuid references members on delete set null,
    joined_at timestamptz not null default now(),
    unique (event_id, user_id)
);

create unique index if not exists members_unique_name on members (event_id, lower(name));

create table if not exists exclusions (
    member_id uuid not null references members on delete cascade,
    excluded_id uuid not null references members on delete cascade,
    primary key (member_id, excluded_id)
);

create table if not exists proposals (
    id uuid primary key default gen_random_uuid(),
    event_id uuid not null references events on delete cascade,
    proposer_id uuid not null references users on delete cascade,
    action jsonb not null,
    created_at timestamptz not null default now(),
    unique (event_id, proposer_id)
);

create table if not exists votes (
    proposal_id uuid not null references proposals on delete cascade,
    member_id uuid not null references members on delete cascade,
    yes boolean not null,
    primary key (proposal_id, member_id)
);
