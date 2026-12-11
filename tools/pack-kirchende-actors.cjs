// Run from the repository root with ImageMagick 6 and curl. Originals stay remote.
'use strict';
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { mkdtempSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const dir = mkdtempSync(join(tmpdir(), 'td2-poses-'));
// Cloudinary versions and checksums from the corresponding Drive PNGs.
// Each row holds one authored pose. Source rectangles exclude the sheet baseline.
// [version, checksum, source rectangle, target height, left inset]
const layouts = {
  stoneguard: [160, [
    ['v1796682085', '8a66125acc38d98d654b6efb9003646e', '343x438+0+0', 136, 27],
    ['v1796682087', '86695bddb008f151bf9ac93cfa148f99', '378x438+0+0', 136, 21],
    ['v1796682090', 'b926ea6bee2e8d5a0bee25ac13ba56a9', '459x452+0+0', 136, 11],
    ['v1796675937', 'a52e7e0fbd4f46fcb67275ee4edf724b', '160x160+0+0', 110, 25]
  ]],
  mistcaller: [384, [
    ['v1796823835', '52bf23cf0f5688d6cd631e7525ef5122', '104x143+238+0', 136, 142],
    ['v1796823838', 'c928448358589a3511cb25e441479f9c', '360x132+48+0', 131, 7],
    ['v1796823840', 'b1d69d2c4774ae46fab5aa27aef51efb', '340x145+173+0', 136, 38],
    ['v1796823842', '313fadc59cdbc90f74d877f1b80e354a', '372x145+136+0', 134, 20]
  ]],
  uprooted: [384, [
    ['v1796824011', '0bb98f52d78fee0744bb4e5d04d645fa', '160x144+84+0', 136, 122],
    ['v1796824013', '5e8e89d0641d68f4ea883309784441c5', '175x149+90+0', 136, 112],
    ['v1796824016', '7ec8f58fd308c53cbc6b661c358e4c09', '385x151+0+0', 136, 10],
    ['v1796824019', '749777d9590292553ea01c1a3dde6d36', '380x147+144+0', 115, 47]
  ]]
};
for (const [type, [width, rows]] of Object.entries(layouts)) {
  const args = [];
  rows.forEach(([version, checksum, rect, height, left], index) => {
    const action = ['idle', 'walk', 'attack', 'death'][index];
    const name = 'td2-gegner-v5-' + type + '-' + action + '-master.png';
    const url = 'https://res.cloudinary.com/xs5rd7mt/image/upload/' + version + '/' + name;
    const bytes = execFileSync('curl', ['-fsSL', '--max-time', '30', url]);
    if (createHash('md5').update(bytes).digest('hex') !== checksum) throw Error(name);
    const file = join(dir, name);
    writeFileSync(file, bytes);
    args.push('(', '-size', width + 'x160', 'xc:none', '(', file, '-crop', rect, '+repage',
      // Key only the neutral export matte at the bottom of the three standing poses.
      ...(type === 'stoneguard' && index < 3
        ? ['-channel', 'A', '-fx', 'j>h*.87 && r>.69 && abs(r-g)+abs(g-b)<.04 ? 0 : a', '+channel'] : []),
      '-resize', 'x' + height, ')', '-geometry', '+' + left + '+' + (148 - height), '-composite', ')');
  });
  execFileSync('convert', [...args, '-append', '-quality', '91', 'dist/assets/enemies/' + type + '-poses-v5.webp']);
}
