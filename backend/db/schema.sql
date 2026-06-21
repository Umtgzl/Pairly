
-- PAIRLY veritabanı şeması
-- profiles → requests → matches


-- 1) PROFILLER
-- Her profil, Supabase Auth'taki bir kullanıcıya birebir bağlıdır.
create table if not exists profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    ad text not null,
    bolum text not null default 'Bilgisayar Mühendisliği',
    sinif int not null check (sinif between 1 and 4),
    guclu_dersler text[] not null default '{}',   -- ders kodları dizisi
    yardim_dersler text[] not null default '{}',  -- ders kodları dizisi
    created_at timestamptz not null default now()
);

-- 2) TALEPLER (çalışma oturumları)
-- Her talep bir profile aittir. Sahibi silinirse talepleri de silinir.
create table if not exists requests (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references profiles(id) on delete cascade,
    tip text not null check (tip in ('birlikte', 'yardim')),
    ders text not null,
    konu text,                                    -- opsiyonel serbest metin
    yer text not null,
    zaman timestamptz not null,
    not_metni text,                               -- kısa not (opsiyonel)
    durum text not null default 'open'
        check (durum in ('open', 'pending', 'matched', 'cancelled', 'expired')),
    created_at timestamptz not null default now()
);

-- 3) EŞLEŞMELER
-- Her eşleşme bir talebe + katılan bir kişiye bağlıdır.
create table if not exists matches (
    id uuid primary key default gen_random_uuid(),
    request_id uuid not null references requests(id) on delete cascade,
    joiner_id uuid not null references profiles(id) on delete cascade,
    durum text not null default 'pending'
        check (durum in ('pending', 'accepted', 'rejected')),
    created_at timestamptz not null default now(),
    -- Aynı kişi aynı talebe iki kez katılamasın
    unique (request_id, joiner_id)
);

-- Sık sorgulanacak alanlara indeks (feed hızlı yüklensin)
create index if not exists idx_requests_durum on requests(durum);
create index if not exists idx_requests_ders on requests(ders);
create index if not exists idx_matches_request on matches(request_id);