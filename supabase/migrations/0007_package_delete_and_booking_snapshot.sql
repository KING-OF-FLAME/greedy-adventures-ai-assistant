-- Packages can be deleted in /admin, not only hidden. A deleted package keeps
-- its override row (removed = true, deleted = true) so its name and price are
-- still known, but it no longer shows in the chat or in the Packages list.
alter table public.catalog_packages add column if not exists deleted boolean not null default false;

-- Each booking keeps the package name and price it was confirmed with, so a
-- later price change or a deleted package does not change an existing booking.
alter table public.bookings add column if not exists package_name text check (package_name is null or char_length(package_name) between 1 and 120);
alter table public.bookings add column if not exists price_amount numeric check (price_amount is null or price_amount >= 0);
alter table public.bookings add column if not exists currency text check (currency is null or currency ~ '^[A-Z]{3}$');
