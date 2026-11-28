# Start here

Implementation work for stages 1–6 is recorded in source handoffs. Hosted
deployment, Android device QA, store operations, and several advanced product
ideas remain open. Use the [documentation index](README.md) for current
references.

## First read

1. [Product brief](GAADIPULSE_COMPREHENSIVE_PRODUCT_BRIEF.md) for current scope and availability caveats.
2. [Project reference](../PROJECT_REFERENCE.md) and [decisions](DECISIONS.md) before implementation changes.
3. [Latest stage handoff](STAGE_6_HANDOFF.md) for actual validation evidence and outstanding work; see prior [Stage 5](STAGE_5_HANDOFF.md), [Stage 4](STAGE_4_HANDOFF.md), [Stage 3](STAGE_3_HANDOFF.md), [Stage 2](STAGE_2_HANDOFF.md), and [Stage 1](STAGE_1_HANDOFF.md) records for history.
4. [Online-only plan](ONLINE_ONLY_PLAN.md) and [external setup/release](EXTERNAL_SETUP_AND_RELEASE.md) before connecting or releasing a real backend.

## Local development

Follow [local setup](LOCAL_SETUP.md). Keep secrets out of source control and use a disposable local database for destructive migration experiments. Never reset a real project.

## Before release

Use the [QA matrix](QA_TEST_MATRIX.md), [feature acceptance scenarios](FEATURE_ACCEPTANCE_MATRIX.md), and [Android release commands](ANDROID_RELEASE_COMMANDS.md). Complete only the checks you can actually execute and record their results in a new stage handoff; do not infer hosted or device verification from source inspection or bundle export.
