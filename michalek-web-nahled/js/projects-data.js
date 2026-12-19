// ====== Data realizací — jeden zdroj pro galerie i administraci ======
// V produkci nahradí databáze; DEMO ukládá změny do localStorage prohlížeče.
// Texty: podklady klienta „Stavby“ (12/2026). Pořadí v rámci kategorie drží klientovo,
// kategorie jsou v „Vše“ prostřídané, aby se střídaly fotky a výkresy.
//   img   — obrázek dlaždice (a detailu, pokud chybí full)
//   full  — obrázek v detailu projektu
//   ba    — dlaždice jako posuvník před / po { pred, po }
//   pos   — object-position fotky v dlaždici
//   link  — odkaz v detailu projektu

const PKM_KEY = 'pkm_projects_v4';

const DEFAULT_PROJECTS = [
  { cat:'rekreacni', tag:'Realizace', img:'img/p-05.jpg', pos:'center 62%',
    title:'Novostavba rekreačního objektu v Ratajích nad Sázavou',
    desc:'Novostavba rekreačního objektu na p.č. st. 257 a 235/6 v k.ú. Rataje nad Sázavou. Jedná se o dřevěnou sendvičovou stavbu od výrobce Truhlářství Rillich.' },
  { cat:'rodinne', tag:'Realizace', img:'img/g-rek-po.jpg', full:'img/p-02.jpg', ba:{ pred:'img/g-rek-pred.jpg', po:'img/g-rek-po.jpg' },
    title:'Stavební úpravy a půdní vestavba RD v Českých Budějovicích',
    desc:'Stavební úpravy, půdní vestavba a zateplení rodinného domu č.p. 1165 v ulici Pekárenská v Českých Budějovicích. Využita dotace „Oprav dům po babičce“.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-19-t.jpg', full:'img/p-19.jpg',
    title:'Stavební úpravy, nástavba a přístavba RD ve Škrovádu',
    desc:'Jednalo se o kompletní přestavbu rodinného domu č.p. 56 ve Škrovádu. Součástí akce byly stavební úpravy, přístavba, nástavba a zateplení staršího rodinného domu. V rámci akce byla využita dotace „Oprav dům po babičce“.' },
  { cat:'ostatni', tag:'Realizace', img:'img/p-08-dlazdice.jpg', full:'img/p-08.jpg', link:'https://www.ubernarda.cz/',
    title:'Penzion U Bernarda ve Slavíkovicích',
    desc:'Stavební úpravy, přístavba, nástavba a změna užívání rodinného domu č.p. 35 ve Slavíkovicích řešily přestavbu rodinného domu na penzion s wellness. Zde jsme se na stavbě podíleli od samého počátku — od studie, přes povolení stavby až po dokumentaci pro provádění stavby a následnou kolaudaci.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-09-t.jpg', full:'img/p-09.jpg',
    title:'Novostavba RD v Bedihošti',
    desc:'Novostavba rodinného domu a vjezdu na p.č. 322/17 a 322/18 v k.ú. Bedihošť. Rodinný dům je jednopodlažní nepodsklepený objekt s valbovou střechou. Objekt je vytápěn tepelným čerpadlem, obsahuje rekuperaci a fotovoltaiku. Energetická třída objektu: A.' },
  { cat:'rekreacni', tag:'Realizace', img:'img/p-06.jpg',
    title:'Novostavba rekreačního objektu v Běstvině',
    desc:'Novostavba rekreačního objektu na p.č. 193/6 v k.ú. Běstvina. Jedná se o dřevěnou sendvičovou stavbu od výrobce Truhlářství Rillich.' },
  { cat:'ostatni', tag:'Výkres', img:'img/p-18-t.jpg', full:'img/p-18.jpg',
    title:'Novostavba skladu v Žirovnici',
    desc:'Novostavba skladu na p.č. 176/8 v k.ú. Žirovnice je navržena ve svažitém terénu. Součástí povolení stavby byly nové vjezdy. Stavba je zděná jednopodlažní s plochou střechou.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-10-t.jpg', full:'img/p-10.jpg',
    title:'Nástavba RD v Horní Vsi',
    desc:'Nástavba rodinného domu č.p. 116 v Horní Vsi pro účel vzniku nové obytné místnosti a terasy směrem do zahrady.' },
  { cat:'ostatni', tag:'Realizace', img:'img/p-01.jpg',
    title:'Novostavba seníku v Hodonicích',
    desc:'Novostavba seníku na p.č. 1520/6 v k.ú. Hodonice u Bechyně. Jednopodlažní objekt je skeletová ocelová konstrukce opláštěná PUR panely.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-20-t.jpg', full:'img/p-20.jpg',
    title:'Půdní vestavba RD ve Slavonicích',
    desc:'Stavební úpravy a půdní vestavba RD č.p. 9 v ulici Jana Žižky ve Slavonicích pro účel nových obytných prostor v podkroví.' },
  { cat:'rekreacni', tag:'Realizace', img:'img/p-04.jpg',
    title:'Novostavba rekreačního objektu v Babicích',
    desc:'Novostavba rekreačního objektu na p.č. st. 163 a 192/5 v k.ú. Babice u Řehenic. Jedná se o dřevěnou sendvičovou stavbu od výrobce Truhlářství Rillich založenou na ocelových vrutech ve svažitém terénu.' },
  { cat:'rodinne', tag:'Vizualizace', img:'img/p-11.jpg',
    title:'Nástavba RD v Jindřichově Hradci',
    desc:'Nástavba rodinného domu č.p. 327 v ulici Ruských legií v Jindřichově Hradci pro účel vzniku nové obytné místnosti.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-12-t.jpg', full:'img/p-12.jpg',
    title:'Stavební úpravy a zateplení RD v Lipolci',
    desc:'Stavební úpravy a zateplení rodinného domu č.p. 71 v Lipolci. Předmětem bylo zateplení RD s čerpáním dotace „Oprav dům po babičce“ a vybudování obytného podkroví.' },
  { cat:'ostatni', tag:'Realizace', img:'img/p-03.jpg',
    title:'Novostavba garáže v Bílém Kameni',
    desc:'Novostavba garáže u rodinného domu č.p. 96 v Bílém Kameni. Jednopodlažní zděná stavba s valbovou střechou.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-13-t.jpg', full:'img/p-13.jpg',
    title:'Přístavba a nástavba RD v Lipolci',
    desc:'Přístavba a nástavba rodinného domu č.p. 54 v Lipolci za účelem přístavby spíže a vybudování obytného podkroví.' },
  { cat:'ostatni', tag:'Realizace', img:'img/p-07.jpg',
    title:'Novostavba přístřešku pro kulturní akce ve Slavíkovicích',
    desc:'Novostavba přístřešku pro obecní kulturní a společenské akce na p.č. 270/94 v k.ú. Slavíkovice u Jemnice. Přístřešek je dřevěná skeletová konstrukce s kapacitou 160 osob.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-14-t.jpg', full:'img/p-14.jpg',
    title:'Novostavba RD v Psárech',
    desc:'Novostavba rodinného domu na p.č. 610/24 v k.ú. Psáry. Jedná se o menší jednopodlažní rodinný dům. Objekt je řešen jako sendvičová dřevostavba od výrobce systému Truhlářství Rillich.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-15-t.jpg', full:'img/p-15.jpg',
    title:'Půdní vestavba RD ve Slavíkovicích',
    desc:'Stavební úpravy a půdní vestavba RD č.p. 71 ve Slavíkovicích pro účely vzniku dalších dvou bytových jednotek v podkroví.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-16-t.jpg', full:'img/p-16.jpg',
    title:'Půdní vestavba RD ve Slavonicích',
    desc:'Stavební úpravy a půdní vestavba rodinného domu č.p. 278 v ulici Rudolecká ve Slavonicích pro účely nových obytných prostor v podkroví.' },
  { cat:'rodinne', tag:'Výkres', img:'img/p-17-t.jpg', full:'img/p-17.jpg',
    title:'Novostavba RD ve Stříbrné',
    desc:'Novostavba rodinného domu na p.č. 2648/1 v k.ú. Stříbrná. Jedná se o menší dřevěnou sendvičovou stavbu od výrobce Truhlářství Rillich založenou na ocelových vrutech ve svažitém terénu.' },
];

const CAT_LABELS = { rodinne:'Rodinné domy', rekreacni:'Rekreační objekty', ostatni:'Ostatní stavby' };

function pkmLoad() {
  try {
    const raw = localStorage.getItem(PKM_KEY);
    if (raw) { const d = JSON.parse(raw); if (Array.isArray(d) && d.length) return d; }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
}
function pkmSave(list) { localStorage.setItem(PKM_KEY, JSON.stringify(list)); }
function pkmReset() { localStorage.removeItem(PKM_KEY); }
