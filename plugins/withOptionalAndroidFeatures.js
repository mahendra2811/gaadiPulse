const {
  withAndroidManifest,
  withAppBuildGradle,
} = require("expo/config-plugins");

const OPTIONAL_FEATURES = [
  "android.hardware.screen.portrait",
  "android.hardware.wifi",
];

module.exports = function withOptionalAndroidFeatures(config) {
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const features = manifest["uses-feature"] ?? [];

    for (const name of OPTIONAL_FEATURES) {
      const feature = features.find(
        (entry) => entry.$["android:name"] === name,
      );
      if (feature) {
        feature.$["android:required"] = "false";
      } else {
        features.push({
          $: { "android:name": name, "android:required": "false" },
        });
      }
    }

    manifest["uses-feature"] = features;
    return mod;
  });

  return withAppBuildGradle(config, (mod) => {
    // Local debug builds should update an installed Play/EAS build regardless
    // of its remote versionCode. Keep store versioning on EAS's remote counter.
    if (mod.modResults.language === "groovy") {
      mod.modResults.contents = mod.modResults.contents.replace(
        /versionCode\s+(\d+)/,
        'versionCode (gradle.startParameter.taskNames.any { it.toLowerCase().contains("debug") } ? 1000000 : $1)',
      );
    }
    return mod;
  });
};
