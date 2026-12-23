-- Lernzeit pro Spieler und Tag (Europe/Berlin). Sums gibt es für aktive Lernzeit, mit Tageslimit.
create table if not exists lw_lernzeit (
  spieler_id bigint not null references lw_spieler(id) on delete cascade,
  tag        date not null,
  sekunden   integer not null default 0 check (sekunden >= 0),
  letzter    timestamptz,
  primary key (spieler_id, tag)
);
alter table lw_lernzeit enable row level security;
