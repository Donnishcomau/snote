// #4: one desktop entry (packaging/snote.desktop) with the launcher names, search keywords, category, window class and icon.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const ENTRY = 'packaging/snote.desktop';

function desktopFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(ROOT, dir)).sort()) {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...desktopFiles(rel));
    else if (name.endsWith('.desktop')) out.push(rel);
  }
  return out;
}

describe('#4 one desktop entry and icon', () => {
  it('1: WHEN packaging/ is listed with every subfolder THEN the only .desktop file is packaging/snote.desktop', () => {
    expect(desktopFiles('packaging')).toEqual([ENTRY]);
  });

  it('2: WHEN packaging/snote.desktop is read THEN its lines are exactly the 13 entry lines, in order, ending in one newline', () => {
    expect(readFileSync(join(ROOT, ENTRY), 'utf8')).toBe(
      [
        '[Desktop Entry]',
        'Type=Application',
        'Version=1.0',
        'Name=snote',
        'GenericName=Simplenote client',
        'Comment=Simplenote notes in the terminal',
        'Exec=snote --focus-or-launch',
        'Icon=snote',
        'Terminal=false',
        'Categories=Utility;TextEditor;',
        'Keywords=notes;simplenote;',
        'StartupWMClass=org.omarchy.snote',
        'StartupNotify=true',
      ].join('\n') + '\n',
    );
  });

  it('3: WHEN the icon the entry names is looked up THEN packaging/icons/snote.svg and packaging/icons/snote-256.png exist and the PKGBUILD installs both as hicolor apps/snote', () => {
    const pkgbuild = readFileSync(join(ROOT, 'packaging/aur/PKGBUILD'), 'utf8');
    expect({
      svg: statSync(join(ROOT, 'packaging/icons/snote.svg')).size > 0,
      png: statSync(join(ROOT, 'packaging/icons/snote-256.png')).size > 0,
      svgInstalled: pkgbuild.includes('install -Dm 644 packaging/icons/snote.svg "$pkgdir/usr/share/icons/hicolor/scalable/apps/snote.svg"'),
      pngInstalled: pkgbuild.includes('install -Dm 644 packaging/icons/snote-256.png "$pkgdir/usr/share/icons/hicolor/256x256/apps/snote.png"'),
      entryInstalled: pkgbuild.includes('install -Dm 644 packaging/snote.desktop "$pkgdir/usr/share/applications/snote.desktop"'),
    }).toEqual({ svg: true, png: true, svgInstalled: true, pngInstalled: true, entryInstalled: true });
  });
});
