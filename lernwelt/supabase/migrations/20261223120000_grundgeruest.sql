-- LearnSum Abi: Grundgerüst (eigenes Supabase-Projekt, NICHT die LearnSum-Datenbank)
-- Zugriff nur serverseitig über die Postgres-Verbindung der App. RLS ist an und hat
-- keine Policies: Über die öffentliche Supabase-API (anon) ist damit nichts lesbar.

create table if not exists lw_spieler (
  id              bigint generated always as identity primary key,
  name            text not null check (char_length(name) between 2 and 24),
  name_key        text not null unique,            -- klein geschrieben, ohne Leerzeichen am Rand
  pin_hash        text not null,                   -- scrypt, nie die PIN selbst
  abi_jahr        int check (abi_jahr between 2026 and 2035),
  faecher         jsonb not null default '{}'::jsonb, -- {"mathe":"LK","chemie":"GK"}
  sums            int not null default 0 check (sums >= 0),
  deko            jsonb not null default '{}'::jsonb, -- angelegte Items
  freundes_code   text not null unique,
  fehlversuche    int not null default 0,
  gesperrt_bis    timestamptz,
  erstellt        timestamptz not null default now(),
  zuletzt         timestamptz not null default now()
);

create table if not exists lw_sitzung (
  token_hash  text primary key,                    -- sha256 des Cookie-Tokens
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  erstellt    timestamptz not null default now(),
  ablauf      timestamptz not null
);
create index if not exists lw_sitzung_spieler on lw_sitzung(spieler_id);

-- Jede Sums-Gutschrift genau einmal (schluessel z. B. 'station:m1:ableitung')
create table if not exists lw_buchung (
  id          bigint generated always as identity primary key,
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  betrag      int not null,
  schluessel  text not null,
  zeit        timestamptz not null default now(),
  unique (spieler_id, schluessel)
);

create table if not exists lw_station (
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  pfad        text not null,
  station     text not null,
  beste       smallint not null default 0 check (beste between 0 and 100), -- bester Anteil auf Anhieb richtig, in %
  fertig_am   timestamptz,
  primary key (spieler_id, pfad, station)
);

create table if not exists lw_aufgabe (
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  aufgabe     text not null,
  bewertung   smallint not null check (bewertung between 0 and 2), -- 0 nicht, 1 teilweise, 2 gelöst
  zeit        timestamptz not null default now(),
  primary key (spieler_id, aufgabe)
);

create table if not exists lw_karte (
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  karte       text not null,
  fsrs        jsonb not null,
  faellig     timestamptz not null,
  primary key (spieler_id, karte)
);
create index if not exists lw_karte_faellig on lw_karte(spieler_id, faellig);

create table if not exists lw_inventar (
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  item        text not null,
  erhalten    timestamptz not null default now(),
  primary key (spieler_id, item)
);

create table if not exists lw_freund (
  spieler_id  bigint not null references lw_spieler(id) on delete cascade,
  freund_id   bigint not null references lw_spieler(id) on delete cascade,
  erstellt    timestamptz not null default now(),
  primary key (spieler_id, freund_id),
  check (spieler_id <> freund_id)
);

alter table lw_spieler  enable row level security;
alter table lw_sitzung  enable row level security;
alter table lw_buchung  enable row level security;
alter table lw_station  enable row level security;
alter table lw_aufgabe  enable row level security;
alter table lw_karte    enable row level security;
alter table lw_inventar enable row level security;
alter table lw_freund   enable row level security;
