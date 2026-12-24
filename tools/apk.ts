// Baut die signierte APK und legt sie als PokeCard-Scanner.apk in den Projektordner.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..'), tmp = join(homedir(), '.gradle', 'tmp-kartenscanner');
if (!existsSync(join(root, 'signatur', 'karten-scanner.jks'))) console.log('Ohne den Ordner „signatur“ wird mit dem Debug-Schlüssel signiert. Diese APK lässt sich nicht über eine veröffentlichte Version installieren.');
mkdirSync(tmp, { recursive: true });
// Java kann im Temp-Ordner unter AppData teils keine lokale Verbindung öffnen, deshalb ein eigener
const env = { ...process.env, JAVA_TOOL_OPTIONS: `-Djdk.net.unixdomain.tmpdir=${tmp.replaceAll('\\', '/')}` };
const run = (cmd: string, cwd = root) => execFileSync(cmd, { cwd, env, stdio: 'inherit', shell: true });
run('npm run build');
run('npx cap sync android');
run('.\\gradlew.bat assembleRelease --console=plain -q', join(root, 'android'));
copyFileSync(join(root, 'android/app/build/outputs/apk/release/app-release.apk'), join(root, 'PokeCard-Scanner.apk'));
console.log('Fertig: PokeCard-Scanner.apk');
