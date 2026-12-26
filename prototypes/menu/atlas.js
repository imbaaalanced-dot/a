// Approximate city centres, not the positions of individual memorials.
// North up, local equirectangular projection at 51.45°N. Labels have separate offsets.
const centres = {
  Dortmund: [51.5142,7.4653,0,-49],
  Witten: [51.4439,7.3354,0,-49],
  Schwerte: [51.4411,7.5675,-7,-49],
  Herdecke: [51.3998,7.4346,64,-13],
  Wetter: [51.3871,7.3927,-55,13]
};
const planned = ['Hagen','Bochum','Essen','Mülheim','Oberhausen'];
const places = {
  7:['Das Denkmal an der Reichshofstraße wurde 1928 den 39 Gefallenen Westhofens im Ersten Weltkrieg gewidmet. Über den Stufen ruht ein geflügelter Bronzehelm.',
    'The memorial on Reichshofstraße was dedicated in 1928 to the 39 soldiers from Westhofen who died in the First World War. A winged bronze helmet rests above the steps.'],
  3:['Gegenüber der Dorfkirche steht das 1927 geweihte Ehrenmal für die Toten des Ersten Weltkriegs. Ein Helm krönt den steinernen Pfeiler.',
    'Opposite the village church, a helmet crowns the stone pillar of this memorial. It was dedicated in 1927 to those who died in the First World War.'],
  4:['Das heutige Kirchenschiff entstand von 1756 bis 1759. Auf dem alten Kirchhof erinnert der schlafende Löwe seit 1879 an die Gefallenen dreier Kriege.',
    'The present nave was built between 1756 and 1759. Since 1879, the sleeping lion in the old churchyard has commemorated those who fell in three wars.'],
  5:['Das Kaiser-Wilhelm-Denkmal wurde 1902 eingeweiht. Der Umbau von 1935 bis 1936 gab der Anlage mit dem Reiterstandbild ihre heutige Form.',
    'The Kaiser Wilhelm monument was inaugurated in 1902. The equestrian statue and its surroundings took their present form during the rebuilding of 1935–36.'],
  6:['Im Park an der Goethestraße sitzt ein Soldat zwischen zwei hohen Pfeilern. Hinter ihm schließt eine steinerne Giebelwand den Platz ab.',
    'In the park on Goethestraße, a soldier sits between two tall pillars. A gabled stone wall encloses the space behind him.'],
  8:['Über der Treppe am Hang stehen vier Steinpfeiler mit einem Kreuz. In die Anlage sind Namenstafeln eingelassen. An einem Pfeiler ist die Jahreszahl 1918 zu lesen.',
    'Four stone pillars and a cross rise above the hillside steps. The memorial holds plaques bearing names. One pillar carries the year 1918.'],
  9:['Auf dem Harkortberg in Wetter steht der Aussichtsturm über dem Harkortsee. Über dem hellen Schaft öffnet sich die Turmkrone mit ihren vier kleinen Dächern.',
    'This lookout tower on the Harkortberg in Wetter overlooks Lake Harkort. Four small roofs crown the open gallery above its pale shaft.']
};
function point([lat,lon]) {
  return [(lon-7.28)*1080,(51.56-lat)*1735];
}
// Simplified course from Schwerte via the Hengsteysee and Harkortsee towards Witten.
const ruhr = [[51.438,7.62],[51.439,7.59],[51.431,7.575],[51.434,7.555],
  [51.425,7.546],[51.421,7.53],[51.409,7.517],[51.410,7.486],[51.415,7.472],
  [51.405,7.455],[51.398,7.442],[51.394,7.428],[51.389,7.42],[51.382,7.409],
  [51.381,7.393],[51.386,7.379],[51.4,7.376],[51.409,7.36],[51.422,7.353],
  [51.427,7.329],[51.441,7.315],[51.432,7.293],[51.44,7.27]].map(point);
function atlas(chapters, target) {
  const pins = Object.entries(centres).map(([name,[lat,lon,dx,dy]])=>{
    const local=chapters.filter(c=>c.city===name);
    if (!local.length) return '';
    const [x,y]=point([lat,lon]);
    const current=target.city===name, done=local.every(c=>c.complete);
    const status=current?'current':done?'complete':local.some(c=>c.open)?'open':'locked';
    const label=current?t('Nächstes Ziel','Next destination'):stateText(status);
    return `<button class="pin ${status}" data-city="${name}" aria-label="${name} · ${label}"
      style="left:${x/3.6}%;top:${y/3.52}%;--dx:${dx}px;--dy:${dy}px">
      <i>${icon(status==='locked'?'lock':done?'check':'journey')}</i><b>${name}</b></button>`;
  }).join('');
  return `<div class="atlas">
    <div class="map" role="group" aria-label="${t('Städte an der Ruhr','Cities along the Ruhr')}">
      <svg viewBox="0 0 360 352" aria-hidden="true">
        <defs><path id="river" d="M${ruhr.map(p=>p.join(' ')).join(' L')}"/></defs>
        <use href="#river" stroke="#142529" stroke-width="8"/>
        <use href="#river" stroke="#6da4ad" stroke-width="4"/>
        <text x="295" y="297">Ruhr</text>
        <g transform="translate(46 51)" stroke="#d7bb79">
          <path d="M0 -23 5 -4 17 0 4 4 0 21 -4 4 -17 0 -5 -4Z" fill="#121918"/>
          <path d="M0 -23V0L-5 -4ZM17 0H0L4 -4ZM0 21V0L4 4ZM-17 0H0L-4 4Z" fill="#d7bb79"/>
          <text y="-30" text-anchor="middle" stroke="none">N</text>
        </g>
      </svg>${pins}
    </div>
    <div class="atlas-foot">
      <p>${t('Wähle eine Stadt, um ihre Denkmäler zu erkunden.','Choose a city to explore its monuments.')}</p>
      <button class="row" data-city="${target.city}">${icon('journey')}<span>${target.city} · ${target.name}</span>${icon('right')}</button>
      <h3>${t('Geplant','Planned')}</h3><p>${planned.join(' · ')}</p>
    </div></div>`;
}
