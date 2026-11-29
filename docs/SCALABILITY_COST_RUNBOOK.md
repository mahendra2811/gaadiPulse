# Scalability and cost runbook

## What is implemented in source

- API and database visibility, slow-query plan examples, backups, retention and
  connection pooling are documented in `DATABASE_PERFORMANCE.md`. Expo uses
  HTTPS/PostgREST and has no persistent database connection pool.
- Request retry/backoff, per-install telemetry throttling, sensitive-operation
  rate limits, batch reminder processing and bounded dashboard recent activity
  have implementation or migration coverage. Load and abuse limits still need
  staging measurement.
- Current app uploads no photos or documents to Supabase Storage. There is no
  app-created bucket or object lifecycle policy to configure. Do not create a
  retention policy for objects that the app does not store.
- Current monthly/weekly totals use server history RPCs. Materialized/precomputed
  aggregates should be considered only after actual query plans and workload
  show a need; no workload evidence justifies a new summary table today.

## Operator monitoring checklist

- [ ] Record monthly Supabase database, Storage, egress, Edge Function and Auth
      usage and compare to the current plan limits.
- [ ] Establish API request/error, query latency, DB CPU/I/O, database size,
      connection saturation, Storage bytes and active-user baselines.
- [ ] Set owner notifications/alerts in Supabase and EAS/Play dashboards using
      observed baseline and plan quotas; verify who receives each alert.
- [ ] Run representative load tests against a disposable staging project before
      forecasted user growth; include reminder worker batch size and retry behavior.
- [ ] Calculate monthly infrastructure cost per monthly active account using
      actual provider invoices and active-account counts. Installation-scoped
      anonymous installation analytics is not an account identifier and must not be relabeled as
      account MAU.
- [ ] Reassess indexes, scheduled work, compute tier and scaling after capturing
      query plans and production/staging measurements.
- [ ] If uploads are introduced later, specify signed/private access, file size
      and content validation, encryption/backups, lifecycle expiry and restore tests
      before enabling Storage.

No hosted monitoring alerts, load test, cost budget or plan change was made by
this local implementation.
