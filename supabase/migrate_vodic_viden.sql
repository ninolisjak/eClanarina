-- Doda polje za sledenje ogleda vodiča po aplikaciji
alter table profili add column if not exists vodic_viden boolean not null default false;
