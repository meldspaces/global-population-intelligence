-- Update run report with smoke result after deploy.

update run_reports
set bugfixes = 'Integrity file check passed (13 series, 108758 cells, corrupt 0). Smoke ok 2026-12-07 after deploy. Home page shows that day\'s topics.'
where observed_on = date '2026-12-07';
