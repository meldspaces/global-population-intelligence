-- Country check: the parade postponement is not US disaster deaths.
-- Social posts are stored with the day they were published. Older rows stay.

update reports
set series_codes = '{}', updated_at = now()
where slug = 'macys-parade-storm';

update topic_context
set series_code = null, aligned = false,
    note = 'A weather postponement in New York. Disaster deaths were removed from this page. No damage total was imported.'
where report_slug = 'macys-parade-storm';

insert into report_links (report_id, kind, title, url, author, account, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'social', 'Execution at Fort Hood',
       'https://x.com/jay_acuna/status/2129385129965768804',
       'Jay', 'jay_acuna', date '2026-12-06',
       'Says Nidal Hasan was executed by firing squad at Fort Hood, and that it is the first US military execution since 1961. The claim was not written into the homicide series.',
       74, 'The post is about this execution. It is not a statistical table.',
       'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'fort-hood-execution'
on conflict (report_id, url) do update set excerpt = excluded.excerpt, published_on = excluded.published_on;

insert into report_links (report_id, kind, title, url, author, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'article', 'AP: Nidal Hasan execution',
       'https://apnews.com/article/nidal-hasan-firing-squad-execution-fort-hood-b51d6938e90e97eff319af229f0a2487',
       'Associated Press', date '2026-12-06',
       'National wire story linked from the post about the Fort Hood execution. The figure was not imported.',
       80, 'A national news source for the same event.',
       'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'fort-hood-execution'
on conflict (report_id, url) do update set excerpt = excluded.excerpt;

insert into report_links (report_id, kind, title, url, author, account, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'social', 'Banjul share of the Gambia vote',
       'https://x.com/ebeeekinteh7/status/2129380027901092153',
       '€b€€King10', 'ebeeekinteh7', date '2026-12-06',
       'A local account compares Banjul totals for Barrow and UDP. The vote counts were not imported.',
       68, 'Local comment on this election. Not a results table.',
       'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'gambia-election'
on conflict (report_id, url) do update set excerpt = excluded.excerpt, published_on = excluded.published_on;

insert into report_links (report_id, kind, title, url, author, account, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'social', 'Senegal–Mauritania wreck tolls disagree',
       'https://x.com/ClavrFalls/status/2129374484918317171',
       'Clavr Falls', 'ClavrFalls', date '2026-12-06',
       'Says the established minimum is 50 deaths and that reports of 100 to 118 remain provisional. Neither figure was imported.',
       76, 'The post is about this wreck and records a disagreement. It is not a statistical table.',
       'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'senegal-migrant-boat'
on conflict (report_id, url) do update set excerpt = excluded.excerpt, published_on = excluded.published_on;

insert into report_links (report_id, kind, title, url, author, account, published_on, excerpt, relevance, relevance_reason, bias_author, bias_account, bias_post)
select r.id, 'social', 'A different strike in Zaporizhzhia',
       'https://x.com/tak_ya_anna/status/2126101963012260222',
       'zharynka', 'tak_ya_anna', date '2026-11-26',
       'A Ukrainian account reports 72 civilians killed at a school in Komyshuvakha on 2 November. That is not the 24 November apartment toll. Neither count was imported.',
       64, 'Same war and region, a different incident. Not the annual battle-death table.',
       'Unrated', 'Unrated', 'Unrated'
from reports r where r.slug = 'ukraine-battle-deaths'
on conflict (report_id, url) do update set excerpt = excluded.excerpt, published_on = excluded.published_on;
