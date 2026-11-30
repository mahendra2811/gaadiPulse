# Play Store listing review checklist

The production listing must describe only features that are enabled and verified
in the build being submitted. Keep claims factual: fuel and expense records,
per-vehicle Owner/Pilot permissions where hosted policies have been verified,
measured full-to-full mileage only when valid readings exist, and reminders only
when delivery has been verified. Do not claim official document verification,
automatic vehicle/fuel detection, GPS tracking, cloud file backup, fraud
detection, predictive maintenance or complete fleet comparison unless those
features have shipped and passed acceptance.

## Search optimization

- [ ] Research current Play Console search terms from actual target users; avoid
      keyword stuffing, competitor trademarks and unsupported localization.
- [ ] Choose a concise title/short description within Play's current limits and
      explain Indian vehicle, fuel, service and expense tracking in the long
      description where accurate.
- [ ] Validate English and Hindi store text with native reviewers. App Hindi
      support does not automatically localize the Play listing.
- [ ] Use real screenshots from the submitted build and keep screenshots,
      feature graphic, app icon and release notes consistent.
- [ ] Recheck Google Play metadata and policy requirements during each release;
      this file does not assert the current listing has been changed.

## Data Safety review

- [ ] Inventory Supabase Auth/profile/shared vehicle records, network/API
      transfer, optional consented analytics, push tokens/notifications, local
      SecureStore/session data, clipboard/share and exported files for the exact
      production build.
- [ ] Confirm collection, sharing, security, deletion and retention answers
      against the deployed backend and privacy notice.
- [ ] Include opt-in anonymous telemetry only if its migration, function,
      deletion path and 90-day cleanup are deployed and verified.
- [ ] Do not claim zero collection because Supabase Auth/session or support email
      exists. Do not infer Data Safety declarations from source without review in
      Play Console.
- [ ] Record reviewer, date, submitted build/version and supporting privacy
      policy links in the release record.

Candidate listing copy, search phrase groups, app-tag advice, screenshot captions
and external campaign hashtags are in
[PLAY_STORE_LISTING_DRAFT.md](PLAY_STORE_LISTING_DRAFT.md). No Play Console text,
keywords, Data Safety form or assets were changed or published. Validate the
draft against current Play Console search/acquisition data and the exact
production build before applying it.
