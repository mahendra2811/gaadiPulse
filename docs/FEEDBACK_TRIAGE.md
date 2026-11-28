# Customer feedback triage

## Intake

The in-app Help Center opens the user's email app for support, bug reports,
feature suggestions and calculation corrections. Drafts include app version
and OS/device type for troubleshooting. The user reviews the message and must
press Send; the app does not silently attach account IDs, vehicle IDs, logs,
registration numbers, records or screenshots.

Support mailbox: `mahendrapuniya92@gmail.com`. This is the current app operator
contact used by the app. Confirm mailbox ownership and response coverage before
public release.

## Triage process

1. Acknowledge customer safety, account-security and data-loss reports first.
   Ask the user not to email passwords, OTPs, payment credentials or full
   registration/document identifiers.
2. Record consent and remove direct personal/vehicle identifiers from internal
   notes unless required to investigate with the user.
3. Classify as security/privacy, data integrity/calculation, crash/reliability,
   accessibility, support/how-to, or product suggestion.
4. Reproduce using the reported app version and a disposable/staging vehicle.
   For incorrect calculations, record the input conditions and expected result;
   validate against the app's transparent calculation rules and retain
   evidence without copying a customer's private ledger.
5. Prioritize security/data loss and release blockers first, then reproducible
   calculation or crash bugs, then accessibility blockers, then recurring
   support friction and feature suggestions.
6. Track an owner, next action, target release or explicit deferral, and close
   the loop with the reporter when an address is available and a reply is
   appropriate.
7. Review repeated categories monthly. Add anonymized known issues to
   `docs/KNOWN_ISSUES.md` and shipped behavior to `docs/CHANGELOG.md`.

Do not promise a public roadmap or response-time SLA until the operator chooses
and publishes a maintained destination and support staffing policy.
