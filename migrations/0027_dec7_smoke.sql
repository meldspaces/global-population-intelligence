-- Record the 7 December smoke result.
-- Dollar quotes keep the apostrophe in "day's" inside the string.
-- A backslash before an apostrophe is not an escape under standard_conforming_strings.

update run_reports
set bugfixes = $smoke$Integrity file check passed (13 series, 108758 cells, corrupt 0). Smoke ok 2026-12-07 after deploy. Home page shows that day's topics.$smoke$
where observed_on = date '2026-12-07';
