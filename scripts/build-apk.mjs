import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  chmodSync,
  copyFileSync,
  renameSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { randomBytes, createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const output = join(root, "artifacts");
mkdirSync(output, { recursive: true });
const configFile = join(output, "android-signing.json");
const keystore = join(output, "saran-connect-release.jks");
const javaHome =
  process.env.JAVA_HOME ||
  "/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home";
if (!existsSync(join(javaHome, "bin/java")))
  throw new Error("Set JAVA_HOME to JDK 17 or newer.");
if (!existsSync(configFile)) {
  if (existsSync(keystore))
    throw new Error(
      "Restore the signing configuration for the existing keystore.",
    );
  writeFileSync(
    configFile,
    JSON.stringify({ password: randomBytes(32).toString("base64url") }),
    { mode: 0o600 },
  );
}
const config = JSON.parse(readFileSync(configFile, "utf8"));
const env = {
  ...process.env,
  JAVA_HOME: javaHome,
  SSW_KEYSTORE: keystore,
  SSW_SIGNING_PASSWORD: config.password,
};
function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: join(root, "android"),
    env,
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(result.status || 1);
}
if (!existsSync(keystore))
  run(join(javaHome, "bin/keytool"), [
    "-genkeypair",
    "-keystore",
    keystore,
    "-alias",
    "saran-connect",
    "-keyalg",
    "RSA",
    "-keysize",
    "3072",
    "-validity",
    "10000",
    "-storepass:env",
    "SSW_SIGNING_PASSWORD",
    "-keypass:env",
    "SSW_SIGNING_PASSWORD",
    "-dname",
    "CN=Saran Connect, O=Saran Speed Ways, C=IN",
  ]);
chmodSync(configFile, 0o600);
chmodSync(keystore, 0o600);
run(join(root, "android/gradlew"), [
  "--no-daemon",
  ...(process.argv.includes("--build-only")
    ? []
    : ["testReleaseUnitTest", "lintRelease"]),
  "assembleRelease",
]);
const apk = join(output, "Saran-Connect-1.1.0.apk");
copyFileSync(
  join(root, "android/app/build/outputs/apk/release/app-release.apk"),
  apk,
);
const digest = createHash("sha256").update(readFileSync(apk)).digest("hex");
writeFileSync(apk + ".sha256", digest + "  Saran-Connect-1.1.0.apk\n");
// Also expose the current APK directly in the project's file explorer.
const projectApk = join(root, "Saran-Speed-Ways.apk");
copyFileSync(apk, projectApk + ".tmp");
renameSync(projectApk + ".tmp", projectApk);
// Keep one clearly named, shareable APK outside the project. Every successful
// build replaces it; signing keys and account credentials stay in artifacts.
const shareDirectory =
  process.env.SSW_APK_SHARE_DIR ||
  join(homedir(), "Desktop", "Saran Speed Ways APK");
mkdirSync(shareDirectory, { recursive: true });
const shareApk = join(shareDirectory, "Saran-Speed-Ways.apk");
copyFileSync(apk, shareApk + ".tmp");
renameSync(shareApk + ".tmp", shareApk);
console.log("Signed APK: " + apk);
console.log("Project APK: " + projectApk);
console.log("APK to share: " + shareApk);
console.log(
  "Back up the private signing files securely; updates must use the same key.",
);
