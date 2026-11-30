# Google Play Store ASO playbook — GaadiPulse

This is the repeatable process for improving GaadiPulse's Google Play discovery
and install conversion. Work from actual Play Console data and the released
build. ASO does not guarantee rank or installs. Google changes Play policies and
console flows, so verify the linked official guidance before each submission.

The current listing text candidate and campaign hashtag set are in
[PLAY_STORE_LISTING_DRAFT.md](PLAY_STORE_LISTING_DRAFT.md). App-side review and
share-link support is implemented in source; Play Console edits and experiments
still require an authorized listing operator.

## 1. Set a baseline before editing

- [ ] Record the date, app version, countries, listing languages, current title,
      short/full descriptions, icon, screenshots and feature graphic.
- [ ] In Play Console, capture store listing visitors, store listing acquisitions,
      conversion rate, search terms/search traffic, country, language, device,
      ratings/reviews, uninstall/retention and crash/ANR trends for a consistent
      period. Use available acquisition and Android vitals reports; not every
      dimension is available for every app.
- [ ] Separate Google Play search/browse traffic from external campaigns. Add
      tagged campaign links for social, website and partner referrals.
- [ ] Note current review score and common themes. Do not solicit only positive
      reviews or offer incentives for ratings.
- [ ] Keep a dated change log of every listing edit and experiment. Change one
      major variable at a time where possible.

## 2. Decide who the listing is for

- [ ] Choose the primary first-release audience. Recommended starting segment:
      Indian owners who manage several personal or small-business vehicles and
      need one record of fuel, service expenses, readings and due dates.
- [ ] Treat drivers/Pilots as a secondary audience unless Console data shows
      strong driver-led acquisition.
- [ ] List the user's search intent and problem in their own words (for example,
      vehicle expense tracker, fuel log, mileage log, fleet vehicle records).
- [ ] Interview users and review search terms surfaced in Play Console and
      customer feedback. Do not assume web keyword tools predict Play ranking.
- [ ] Choose a clear positioning: a vehicle logbook and expense manager with
      vehicle-by-vehicle records and controlled Owner/Pilot access.
- [ ] Keep hashtags for external campaign posts. Play listing text should use
      natural descriptive language; avoid hashtag blocks and repeated keywords.
- [ ] Make a feature/claim ledger. For every sentence or graphic claim, point to
      a feature enabled in the submitted build and verified for the target user.
      Current boundaries are in `../GAADIPULSE_PRODUCT_AND_SALES_GUIDE.md`.

## 3. Research search phrases

- [ ] Collect real phrases from Play Console search acquisition, support
      questions, user interviews, reviews and relevant local vocabulary.
- [ ] Group phrases by intent: vehicle expense tracking; fuel/charging log;
      service and maintenance reminders; mileage/odometer log; small fleet
      records; Hindi or regional-language queries where listing localization is
      genuinely ready.
- [ ] Prioritize a small set of relevant concepts. Use natural language in the
      title, short description and full description; never repeat keywords just
      to increase density.
- [ ] Avoid competitor/app names, unrelated popular terms, unsupported vehicle
      claims, and phrases that imply automatic tracking or fuel-consumption
      detection.
- [ ] Recheck terminology with target users. An Owner/Pilot role model may need
      plain-language explanation such as owner and driver access.

## 4. Write and localize listing copy

- [ ] Keep the app title within the current 30-character limit and make the
      product identity understandable. A working candidate to test is
      **GaadiPulse: Vehicle Logbook** (27 characters); confirm exact count in
      Play Console before submission.
- [ ] Make the short description state the leading user benefit, not a keyword
      pile. Candidate (74 characters):

  > Track vehicle fuel, expenses, readings and reminders in one logbook.
  > (68 characters; confirm the count in Play Console.)

- [ ] Write the full description in this order: user problem; what the app helps
      users record; how vehicle-wise histories and collaboration work; what
      Insights/reports contain; limitations that matter; clear call to action.
- [ ] Use short paragraphs and scannable bullets. Avoid repeating the short
      description, excessive capitalization, emoji clutter, ranking language,
      guarantees, unverifiable testimonials and time-limited offers.
- [ ] Do not claim “free” in listing metadata, #1/best, guaranteed savings,
      automatic trip/fuel detection, GPS tracking, uploaded document backup,
      predictive maintenance, verified government documents, or features that
      are deferred/disabled.
- [ ] Describe efficiency carefully: any mileage/efficiency view requires
      eligible, valid recorded intervals; fuel purchased is not the same as fuel
      consumed.
- [ ] Localize title, short/full description and graphics only for languages
      with real translation and native review. The app's Hindi UI alone does not
      make a Hindi Play listing ready. Keep English and Hindi messaging
      consistent with actual UI and support capability.
- [ ] Have a fluent local reviewer check spelling, natural search language,
      cultural fit and claim accuracy. Avoid machine-translated graphics.

## 5. Prepare store creative assets

- [ ] Use the actual GaadiPulse icon, with strong contrast and legibility at
      small sizes. Review it against category competitors in Play search results.
- [ ] Make a feature graphic that communicates one primary benefit at a glance
      and remains legible when cropped. Use current Play Console dimensions and
      file rules; do not use it as a fake screenshot.
- [ ] Capture real screens from the submitted production build using clean,
      believable sample data. Remove personal, financial, email, registration
      and account details before capture.
- [ ] Order screenshots as a short story: (1) vehicle-wise home/garage,
      (2) fuel or charging log, (3) expenses and readings, (4) reminders,
      (5) Owner/Pilot access, (6) Insights and PDF/CSV reports.
- [ ] Each screenshot should show one benefit, use readable localized captions
      if captions are included, and match current product behavior. Do not
      fabricate charts, customer endorsements, rankings, mileage or savings.
- [ ] Design screenshots for phone-first viewing; check text at thumbnail size,
      safe margins, contrast, cropping, status/navigation bars, light/dark theme
      consistency and current Play specifications.
- [ ] Add tablet/other device screenshots only when those layouts are supported
      and visually accepted on those devices.
- [ ] Add a promotional video only if it is an accurate, maintained walkthrough
      with captions and a working public YouTube URL. A video is optional.
- [ ] Keep localized screenshots and graphics synchronized with that locale's
      copy. Recheck all current Play asset sizes and formats in Console.

## 6. Complete trust and policy details

- [ ] Confirm app name, category, contact email, developer identity, support
      website, privacy-policy URL and terms/support routes are correct and live.
- [ ] The privacy policy must be publicly accessible, non-editable, app-specific,
      and explain collection, use, sharing, security, retention, deletion and a
      privacy contact. It must agree with actual deployed services and the
      listing's Data Safety answers.
- [ ] Audit the production build and backend data flows before completing Data
      Safety: account/profile data, shared vehicle/financial records, network
      transfers, optional consented analytics, push tokens, local session data,
      and files users choose to export/share. Never infer “no data collected”
      from source code alone.
- [ ] Verify Ads, target audience, content rating, app access/reviewer
      instructions, permissions, financial features declarations (if asked),
      and all App content declarations in Play Console.
- [ ] Provide reviewer credentials/instructions for restricted areas without
      exposing real customer data or secrets. Keep test account access valid.
- [ ] Check that the listing developer/entity, privacy policy, support contact,
      app behavior and Data Safety statements do not contradict one another.
- [ ] Review current Google Play Developer Program policies and app content
      requirements before every rollout.

## 7. Improve the app experience behind the listing

- [ ] Ensure the first session reaches a useful state quickly: clear sign-in,
      understandable first vehicle setup, sample guidance without fake customer
      data, and a simple first successful record flow.
- [ ] Explain why permissions or sign-in are needed at the moment they matter.
- [ ] Remove dead ends, broken links, misleading disabled features and crashes.
      Errors must offer a recovery path.
- [ ] Verify performance, crashes, ANRs, startup, small-screen layouts, large
      text, TalkBack and common Android versions with the release build.
- [ ] Monitor Android vitals and user feedback after each release; prioritize
      severe stability/accessibility defects before more listing polish.
- [ ] Keep release notes specific to user-facing changes and localized where
      appropriate.

## 8. Publish safely and check the live page

- [ ] Validate the exact signed AAB, package `com.pooniya.gaadipulse`, version,
      app icon, permissions, privacy setup and tested backend before rollout.
- [ ] Release through internal testing, then closed testing or a staged rollout
      appropriate to the release. Test the Play-delivered build, not only a debug
      install.
- [ ] Preview the listing on multiple phone sizes and in each selected locale.
- [ ] Check the public Google Play page after review: title, copy, screenshots,
      icon, localized assets, links, contact details and install flow.
- [ ] Use a staged rollout for material app changes where appropriate; watch
      crash/ANR reports, reviews, uninstall signals and support contacts. Pause
      rollout if a serious regression appears.

## 9. Run controlled Play Store listing experiments

- [ ] Wait until the listing has enough relevant traffic for a useful result.
      Use Play Console's experiment estimate rather than an arbitrary short
      duration.
- [ ] Test one major asset at a time: icon, first screenshot, feature graphic,
      or copy/localized listing. Keep the current listing as the control.
- [ ] Choose the metric that matches the hypothesis, such as unique user install
      clicks for conversion. Do not declare a winner from a few installs or
      overlapping uncertain results.
- [ ] Record the hypothesis, variants, dates, audience, metric, confidence/result
      and decision. Apply a winning variant only after reviewing the result.
- [ ] Do not repeatedly edit a live listing while an experiment is collecting
      data; that makes interpretation harder.
- [ ] Use localized experiments for languages with sufficient traffic and
      reviewed localized assets. Play supports experiments on default graphics
      and localized listings; check current Console availability and limits.

## 10. Build a sustainable acquisition and review loop

- [ ] Ask users for feedback at an appropriate moment, without blocking their
      work or conditioning rewards on a positive rating. Never buy, fake or
      selectively solicit positive reviews.
- [ ] Reply professionally to reviews, identify recurring product issues, and
      feed them into the roadmap. Do not expose user/account details in replies.
- [ ] Publish useful educational content and link to the Play listing with
      tagged campaign URLs. Keep claims consistent with the store page.
- [ ] Build a help/contact path that is monitored and responds within a stated
      realistic window. Correct support failures damage trust and conversion.
- [ ] Review metrics monthly and after every meaningful release: search terms,
      listing visitors, conversion, acquisition source, country/language mix,
      uninstall/retention, review themes, crash/ANR trends and experiment results.
- [ ] Maintain a prioritized backlog: discoverability, listing conversion,
      first-session activation, stability and retention. Do not optimize installs
      in isolation if new users cannot complete setup or get ongoing value.

## Suggested initial GaadiPulse positioning

**Audience:** Indian owners managing multiple personal or small-business
vehicles, with drivers/Pilots as collaborators.

**Core promise:** Keep each vehicle's fuel, charging, expenses, observed readings
and important dates in one organized logbook.

**Proof points:** vehicle-wise histories; optional KM/hour readings; permission-
controlled Owner/Pilot access; reminders; Insights and PDF/CSV exports.

**Candidate title:** `GaadiPulse: Vehicle Logbook` — 27 characters.

**Candidate short description:** `Track vehicle fuel, expenses, readings and
reminders in one logbook.` — 68 characters (verify in Play Console).

These are draft options, not published metadata. Confirm search language with
actual target users and ensure every claim is enabled and verified in the
production listing build. The title limit is 30 characters; short description 80;
full description 4,000. Check current Console limits before submission.

## Official Google Play references

- [Create and set up your app](https://support.google.com/googleplay/android-developer/answer/9859152)
- [Best practices for your store listing](https://support.google.com/googleplay/android-developer/answer/13393723)
- [Run A/B tests on your store listing](https://support.google.com/googleplay/android-developer/answer/12053285)
- [Create custom store listings](https://support.google.com/googleplay/android-developer/answer/9867158)
- [Prepare your app for review](https://support.google.com/googleplay/android-developer/answer/9859455)
