-- Retire Bodo and Kashmiri while preserving profile rows and the locale FK.
-- Existing preferences move to the default locale before allowlist removal.
update public.profiles
set locale = 'en-IN'
where locale in ('brx-IN', 'ks-IN');

delete from public.supported_locales
where code in ('brx-IN', 'ks-IN');
