/* Country maps: outlines from amCharts geodata (lat/lon GeoJSON), drawn with d3-geo. Physical features are hand-placed approximations. */
(function(){
const LIB={d3:'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js',geo:n=>'https://unpkg.com/@amcharts/amcharts4-geodata@4.1.33/'+n+'.js'};
const FILE={JP:'japanLow',ID:'indonesiaLow',EG:'egyptLow',DE:'germanyLow',CA:'canadaLow',BR:'brazilLow',AU:'australiaLow',NP:'nepalLow',BT:'bhutanLow',BD:'bangladeshLow',LK:'sriLankaLow',CN:'chinaLow'};
const ASP={CA:.62,ID:.62,JP:.95,EG:.95,DE:.95,NP:.62,BT:.66,BD:1.15,LK:1.35,CN:.82};
const C={
NP:{cap:['काठमांडू',85.32,27.72],cities:[['पोखरा',83.99,28.21],['विराटनगर',87.27,26.45],['बीरगंज',84.88,27.01],['नेपालगंज',81.62,28.05],['लुंबिनी',83.28,27.47],['जनकपुर',85.92,26.73]],seas:[],
 peak:['एवरेस्ट 8,849 मी',86.925,27.988],mts:[['कंचनजंघा',88.147,27.703],['अन्नपूर्णा',83.82,28.6],['धौलागिरि',83.49,28.7]],
 ranges:[['महान हिमालय',[[80.9,30.2],[82.2,29.9],[83.4,28.9],[85.3,28.3],[86.9,27.95],[88.1,27.75]]],['महाभारत श्रेणी',[[81.2,28.8],[83,27.95],[85,27.45],[87.4,26.95]]]],
 rivers:[['कोसी',[[86.95,27.9],[87.15,27.0],[87.0,26.4]]],['गंडकी',[[83.75,28.85],[83.85,28.0],[84.25,27.65],[84.1,27.35]]],['कर्णाली',[[81.75,30.0],[81.6,29.2],[81.3,28.6],[81.1,28.3]]],['महाकाली',[[80.95,30.1],[80.55,29.5],[80.15,28.85]]]],
 lakes:[['रारा झील',82.08,29.53]],zones:[['तराई',84.6,27.05,'plain'],['काठमांडू घाटी',85.35,27.6,'low']]},
BT:{cap:['थिम्पू',89.64,27.47],cities:[['पारो',89.41,27.43],['पुनाखा',89.86,27.58],['फुंत्शोलिंग',89.39,26.85],['गेलेफू',90.48,26.87],['त्राशिगांग',91.55,27.33],['बुमथांग',90.75,27.55]],seas:[],
 peak:['गंगखर पुएनसुम 7,570 मी',90.32,28.05],ranges:[['महान हिमालय',[[89.15,27.9],[89.9,28.2],[90.6,28.1],[91.3,28.0]]]],
 rivers:[['वांग छू',[[89.35,27.8],[89.6,27.4],[89.6,26.85]]],['संकोश',[[89.8,27.9],[89.87,27.55],[90.0,27.0],[89.95,26.75]]],['मानस',[[91.5,27.4],[91.0,27.1],[90.75,26.8]]]],
 lakes:[],zones:[['दुआर मैदान',90.3,26.85,'plain'],['टाइगर्स नेस्ट',89.36,27.49,'rock']]},
BD:{cap:['ढाका',90.41,23.81],cities:[['चटगाँव',91.83,22.36],['खुलना',89.56,22.85],['राजशाही',88.6,24.37],['सिलहट',91.87,24.89],['कॉक्स बाज़ार',91.98,21.43],['रंगपुर',89.25,25.75]],
 seas:[['बंगाल की खाड़ी',90.2,21.1]],peak:['साका हाफ़ोंग ~1,050 मी',92.6,21.79],ranges:[['चटगाँव पहाड़ियाँ',[[92.15,23.4],[92.25,22.6],[92.35,21.9]]]],
 rivers:[['पद्मा (गंगा)',[[88.1,24.85],[88.6,24.3],[89.6,23.85],[90.3,23.5],[90.6,23.25]]],['जमुना (ब्रह्मपुत्र)',[[89.8,25.95],[89.7,25.0],[89.75,24.2],[89.75,23.85]]],['मेघना',[[91.0,24.4],[90.9,23.8],[90.6,23.2],[90.7,22.6],[91.0,22.3]]],['तीस्ता',[[88.95,26.25],[89.3,25.9],[89.6,25.6]]]],
 lakes:[],zones:[['सुंदरबन',89.3,22.0,'forest'],['हाओर (दलदल)',91.2,24.6,'low']]},
LK:{cap:['कोट्टे · कोलंबो',79.9,6.9],cities:[['कैंडी',80.64,7.29],['जाफ़ना',80.01,9.66],['गॉल',80.22,6.05],['त्रिंकोमाली',81.23,8.57],['अनुराधापुर',80.41,8.31],['बट्टिकलोआ',81.7,7.73]],
 seas:[['हिंद महासागर',81.3,5.6],['मन्नार की खाड़ी',79.3,8.4],['पाक जलडमरूमध्य',79.55,10.05],['बंगाल की खाड़ी',82.2,9.2]],
 peak:['पिदुरुतलागला 2,524 मी',80.77,7.0],mts:[['श्री पाद (एडम्स पीक)',80.5,6.81]],ranges:[],
 rivers:[['महावेली गंगा',[[80.75,6.95],[80.62,7.27],[80.95,7.45],[81.05,7.9],[81.22,8.45]]]],
 lakes:[['पराक्रम समुद्र',81.0,7.92]],reef:['राम सेतु',[[79.95,9.1],[79.62,9.15],[79.3,9.2]]],zones:[['मध्य उच्चभूमि',80.75,7.05,'hill'],['सिगिरिया',80.76,7.96,'rock']]},
CN:{cap:['बीजिंग',116.4,39.9],cities:[['शंघाई',121.47,31.23],['ग्वांगझोउ',113.26,23.13],['चोंगछिंग',106.55,29.56],['वुहान',114.3,30.59],['शीआन',108.94,34.34],['उरुमछी',87.62,43.83],['ल्हासा',91.17,29.65],['हार्बिन',126.63,45.75],['हांगकांग',114.17,22.32]],
 seas:[['पीला सागर',123.5,35.6],['पूर्वी चीन सागर',125,28.8],['दक्षिण चीन सागर',115,17.5]],peak:['एवरेस्ट 8,849 मी',86.925,27.988],
 ranges:[['हिमालय',[[80,30.6],[84,29.1],[88,27.95],[92,27.9],[95,29.1]]],['कुनलुन',[[78,36],[84,36.1],[90,36],[96,35.4]]],['तियान शान',[[75,40.6],[80,42],[86,43.2],[92,43.1]]]],
 rivers:[['यांग्त्से',[[91,34],[97,33],[99.5,28],[102,26.5],[104.6,28.8],[106.5,29.5],[110,30.8],[112,30.2],[114.3,30.6],[117,31],[119,32.2],[121.8,31.4]]],['ह्वांग हो (पीली नदी)',[[96,35],[101,36],[103.8,36.1],[106.2,38.5],[107.5,40.6],[110.5,40.3],[110.5,35],[113,34.8],[116.5,36],[119,37.7]]],['शी (पर्ल)',[[104,24.5],[108,23.5],[111.3,23.4],[113.3,23.1]]],['यारलुंग त्सांगपो (ब्रह्मपुत्र)',[[82,30.5],[86,29.2],[90,29.3],[93,29.3],[94.9,29.6],[95.3,28.5]]]],
 lakes:[['छिंगहाई झील',100.2,36.9]],zones:[['तिब्बत का पठार',88,32.6,'hill'],['गोबी',105,42.3,'sand'],['तकलामकान',83,38.9,'sand'],['उत्तर चीन मैदान',116,36,'plain'],['लोएस पठार',108.3,36.9,'hill']]},
JP:{cap:['टोक्यो',139.69,35.69],cities:[['ओसाका',135.50,34.69],['साप्पोरो',141.35,43.06],['फ़ुकुओका',130.40,33.59],['नागोया',136.91,35.18],['हिरोशिमा',132.46,34.39]],
 seas:[['जापान सागर',134.5,40.5],['प्रशांत महासागर',143.5,32.5],['पूर्वी चीन सागर',127.5,30.5],['ओखोत्स्क सागर',146.5,46.5]],
 peak:['माउंट फ़ूजी 3,776 मी',138.73,35.36],ranges:[['जापानी आल्प्स',[[137.6,36.8],[137.7,36.3],[137.9,35.8]]],['ओउ पर्वत',[[140.9,40.8],[140.8,39.5],[140.4,38.2]]]],
 rivers:[['शिनानो',[[138.2,36.2],[138.4,36.7],[138.9,37.6],[139.05,37.95]]],['तोने',[[139.0,36.8],[139.4,36.2],[140.2,35.9],[140.85,35.75]]],['इशिकारी',[[142.9,43.6],[141.8,43.3],[141.4,43.25]]]],
 lakes:[['बीवा झील',136.08,35.25]],zones:[]},
ID:{cap:['जकार्ता',106.85,-6.21],cities:[['सुरबाया',112.75,-7.25],['मेदान',98.67,3.59],['मकास्सर',119.42,-5.14],['डेनपसार (बाली)',115.22,-8.65],['नुसंतारा',116.7,-0.97]],
 seas:[['हिंद महासागर',103,-10.5],['जावा सागर',111,-5],['दक्षिण चीन सागर',109,5.5],['बांडा सागर',127,-6],['प्रशांत महासागर',137,2]],
 peak:['पुंचक जया 4,884 मी',137.16,-4.08],ranges:[['बारिसान पर्वत',[[95.5,5],[98.5,2.5],[101,-1],[103,-3.5],[104.5,-5.5]]],['सुदीरमन पर्वत',[[135,-3.6],[137,-4],[139,-4.3],[140.8,-4.6]]]],
 rivers:[['कपुआस',[[113.6,0.8],[111.5,0.1],[109.3,-0.1]]],['महाकाम',[[115.4,0.9],[116.3,-0.2],[117.4,-0.6]]],['मूसी',[[103.0,-3.0],[104.7,-2.97],[104.9,-2.3]]]],
 lakes:[['तोबा झील',98.85,2.6]],volc:[['क्राकाटोआ',105.42,-6.10],['मेरापी',110.45,-7.54]],zones:[]},
EG:{cap:['काहिरा',31.24,30.04],cities:[['अलेक्ज़ेंड्रिया',29.92,31.20],['असवान',32.90,24.09],['लक्सर',32.64,25.69],['पोर्ट सईद',32.30,31.26],['स्वेज़',32.55,29.97]],
 seas:[['भूमध्य सागर',28.5,32.4],['लाल सागर',35.5,25.5]],peak:['माउंट कैथरीन 2,629 मी',33.95,28.51],ranges:[['लाल सागर पहाड़ियाँ',[[33.5,28],[34.3,26],[35,24.2]]]],
 rivers:[['नील',[[31.4,22.0],[32.9,24.1],[32.6,25.7],[31.8,26.6],[31.2,27.2],[30.8,28.3],[31.1,29.3],[31.24,30.05],[30.9,30.8],[30.4,31.45]]],['',[[31.24,30.05],[31.4,30.9],[31.8,31.5]]],['स्वेज़ नहर',[[32.3,31.25],[32.33,30.6],[32.55,29.95]]]],
 lakes:[['नासिर झील',32.6,22.9]],zones:[['पश्चिमी मरुस्थल',27.5,26,'sand'],['पूर्वी मरुस्थल',33.2,26.6,'sand'],['सिनाई',33.8,29.8,'hill'],['क़त्तारा गर्त −133 मी',27.3,29.6,'low']]},
DE:{cap:['बर्लिन',13.40,52.52],cities:[['हैम्बर्ग',9.99,53.55],['म्यूनिख',11.58,48.14],['कोलोन',6.96,50.94],['फ़्रैंकफ़र्ट',8.68,50.11],['स्टटगार्ट',9.18,48.78]],
 seas:[['उत्तरी सागर',7.2,54.6],['बाल्टिक सागर',13,54.75]],peak:['त्सुगश्पित्से 2,962 मी',10.98,47.42],ranges:[['आल्प्स',[[9.8,47.55],[11.2,47.5],[13,47.62]]]],
 rivers:[['राइन',[[7.6,47.6],[8.2,49.0],[8.3,50.0],[7.6,50.4],[7.0,50.9],[6.7,51.4],[6.2,51.85]]],['एल्बे',[[14.3,50.8],[13.7,51.05],[12.4,51.9],[11.6,52.4],[10.6,53.3],[9.9,53.55],[8.8,53.9]]],['डेन्यूब',[[8.5,47.95],[10.0,48.4],[11.4,48.75],[12.1,49.0],[13.4,48.57]]],['ओडर',[[14.6,50.9],[14.75,51.8],[14.65,52.6],[14.3,53.4]]]],
 lakes:[['कॉन्स्टेंस झील',9.3,47.62]],zones:[['उत्तरी जर्मन मैदान',10.2,52.9,'plain'],['ब्लैक फ़ॉरेस्ट',8.15,48.1,'hill'],['हार्ज़',10.6,51.75,'hill']]},
CA:{cap:['ओटावा',-75.70,45.42],cities:[['टोरंटो',-79.38,43.65],['मॉन्ट्रियल',-73.57,45.50],['वैंकूवर',-123.12,49.28],['कैलगरी',-114.07,51.05],['विनिपेग',-97.14,49.90],['हैलिफ़ैक्स',-63.57,44.65]],
 seas:[['प्रशांत महासागर',-136,50],['अटलांटिक महासागर',-55,44],['आर्कटिक महासागर',-105,78],['हडसन की खाड़ी',-85.5,59.5],['ब्यूफ़ोर्ट सागर',-135,71.5]],
 peak:['माउंट लोगान 5,959 मी',-140.40,60.57],ranges:[['रॉकी पर्वत',[[-127,58],[-122,54],[-117,51],[-114.5,49]]],['तटीय पर्वत',[[-134,59],[-128,54],[-123,50]]]],
 rivers:[['मैकेंज़ी',[[-117,61.5],[-121,62.5],[-126,64.5],[-130,67],[-134.5,68.8]]],['सेंट लॉरेंस',[[-76.4,44.2],[-75,45],[-73.6,45.5],[-71.2,46.8],[-68,48.8],[-64.5,49.5]]],['यूकॉन',[[-135,61],[-139,63.5],[-141,64.5]]]],
 lakes:[['सुपीरियर',-87.5,47.6],['ह्यूरॉन',-82.3,44.9],['ग्रेट बेयर झील',-121,66]],zones:[['कनाडाई शील्ड',-82,53,'hill'],['प्रेयरी मैदान',-106,51.5,'plain']]},
BR:{cap:['ब्रासीलिया',-47.88,-15.79],cities:[['साओ पाउलो',-46.63,-23.55],['रियो डी जनेरियो',-43.17,-22.91],['साल्वाडोर',-38.50,-12.97],['मनाउस',-60.02,-3.12],['फ़ोर्टालेज़ा',-38.54,-3.72]],
 seas:[['अटलांटिक महासागर',-32,-14]],peak:['पिको दा नेब्लिना 2,995 मी',-66.0,0.8],ranges:[],
 rivers:[['अमेज़न',[[-70,-4.2],[-65,-3.5],[-60,-3.1],[-55,-2.3],[-52,-1.6],[-50,-0.5]]],['रियो नेग्रो',[[-67,0.8],[-64,-0.5],[-60,-3.1]]],['साओ फ़्रांसिस्को',[[-46.5,-20],[-44.5,-16],[-43,-11.5],[-40,-9.4],[-36.5,-10.5]]],['पराना',[[-51,-20],[-53,-22.5],[-54.6,-25.5]]]],
 lakes:[['इगुआसू जलप्रपात',-54.44,-25.69]],zones:[['अमेज़न बेसिन (वर्षावन)',-62,-6,'forest'],['ब्राज़ील उच्चभूमि',-46,-14,'hill'],['पंतानाल',-57,-18,'low'],['गयाना उच्चभूमि',-61,3,'hill']]},
AU:{cap:['कैनबरा',149.13,-35.28],cities:[['सिडनी',151.21,-33.87],['मेलबर्न',144.96,-37.81],['ब्रिस्बेन',153.03,-27.47],['पर्थ',115.86,-31.95],['एडिलेड',138.60,-34.93],['डार्विन',130.84,-12.46],['होबार्ट',147.33,-42.88]],
 seas:[['हिंद महासागर',106,-28],['कोरल सागर',155,-17],['तस्मान सागर',158,-38],['तिमोर सागर',125,-11.5]],peak:['माउंट कोसियुस्को 2,228 मी',148.26,-36.46],
 ranges:[['ग्रेट डिवाइडिंग रेंज',[[145.5,-16],[147,-21],[150,-26],[151,-30],[149.5,-34],[147,-37]]]],
 rivers:[['मरे',[[148.1,-36.5],[146,-36],[143.5,-34.9],[140.8,-34.0],[139.4,-35.5]]],['डार्लिंग',[[150,-29.5],[146,-30.1],[143.5,-31.9],[142,-34.1]]]],
 lakes:[['लेक आयर −15 मी',137.3,-28.4]],reef:[[143.5,-11],[146,-16],[149,-20],[152.5,-24]],zones:[['ग्रेट विक्टोरिया मरुस्थल',127,-28.5,'sand'],['ग्रेट सैंडी मरुस्थल',123,-20.5,'sand'],['सिम्पसन मरुस्थल',137,-25,'sand'],['उलुरु',131.04,-25.34,'rock']]}
};
const HN={IN:'भारत',CN:'चीन',NP:'नेपाल',BT:'भूटान',BD:'बांग्लादेश',MM:'म्यांमार',PK:'पाकिस्तान',AF:'अफ़ग़ानिस्तान',LK:'श्रीलंका',MV:'मालदीव',RU:'रूस',MN:'मंगोलिया',KZ:'कज़ाख़स्तान',KG:'किर्गिज़स्तान',TJ:'ताजिकिस्तान',LA:'लाओस',VN:'वियतनाम',KP:'उत्तर कोरिया',KR:'दक्षिण कोरिया',JP:'जापान',TW:'ताइवान',PH:'फ़िलीपींस',MY:'मलेशिया',SG:'सिंगापुर',TH:'थाईलैंड',KH:'कंबोडिया',TL:'तिमोर-लेस्ते',PG:'पापुआ न्यू गिनी',AU:'ऑस्ट्रेलिया',BN:'ब्रुनेई',IR:'ईरान',UZ:'उज़्बेकिस्तान',TM:'तुर्कमेनिस्तान',LY:'लीबिया',SD:'सूडान',IL:'इज़राइल',PS:'फ़िलिस्तीन',JO:'जॉर्डन',SA:'सऊदी अरब',US:'अमेरिका',MX:'मेक्सिको',GL:'ग्रीनलैंड',FR:'फ़्रांस',PL:'पोलैंड',CZ:'चेक गणराज्य',AT:'ऑस्ट्रिया',CH:'स्विट्ज़रलैंड',BE:'बेल्जियम',NL:'नीदरलैंड',LU:'लक्ज़मबर्ग',DK:'डेनमार्क',AR:'अर्जेंटीना',UY:'उरुग्वे',PY:'पराग्वे',BO:'बोलीविया',PE:'पेरू',CO:'कोलंबिया',VE:'वेनेज़ुएला',GY:'गयाना',SR:'सूरीनाम',GF:'फ़्रेंच गयाना',NZ:'न्यूज़ीलैंड'};
const loaded={};
function load(src){return loaded[src]||(loaded[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
const GEO={};const g=n=>GEO[n];
const imp=n=>GEO[n]?Promise.resolve():import(LIB.geo(n)).then(m=>{GEO[n]=m.default});
function rewind(f){ // d3 wants clockwise outer rings
 const fix=r=>{const a=d3.geoArea({type:'Polygon',coordinates:[r]});return a>2*Math.PI?r.slice().reverse():r};
 const geom=f.geometry;if(!geom)return f;
 if(geom.type==='Polygon')geom.coordinates=geom.coordinates.map(fix);
 else if(geom.type==='MultiPolygon')geom.coordinates=geom.coordinates.map(p=>p.map(fix));
 return f}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function proj(code,feat,W,H){
 const p=code==='CA'?d3.geoConicConformal().parallels([49,70]).rotate([96,0]):d3.geoMercator();
 const pad=Math.round(W*0.06);p.fitExtent([[pad,pad],[W-pad,H-pad]],feat);return p}
const EN={'काठमांडू (राजधानी)':'Kathmandu (capital)','पोखरा':'Pokhara','विराटनगर':'Biratnagar','बीरगंज':'Birgunj','नेपालगंज':'Nepalgunj','लुंबिनी':'Lumbini','जनकपुर':'Janakpur','एवरेस्ट 8,849 मी':'Everest 8,849 m','कंचनजंघा':'Kangchenjunga','अन्नपूर्णा':'Annapurna','धौलागिरि':'Dhaulagiri','महान हिमालय':'Great Himalaya','महाभारत श्रेणी':'Mahabharat range','कोसी':'Kosi','गंडकी':'Gandaki','कर्णाली':'Karnali','महाकाली':'Mahakali','रारा झील':'Rara lake','तराई':'Terai','काठमांडू घाटी':'Kathmandu valley','राजनीतिक नक़्शा':'Political map','भौतिक नक़्शा':'Physical map'};
/* data-lang="en" on a .maps box: English labels (add a country's names to EN) */
function toEn(box){box.querySelectorAll('text,button').forEach(x=>{const t=x.textContent;if(EN[t])x.textContent=EN[t]});
 const k=box.querySelectorAll('.mapkey');if(k[0])k[0].innerHTML='<span class="k cap">★</span> capital · <span class="k city">●</span> big cities · coloured parts = regions (touch for the name) · grey = neighbouring countries · <b>thick dark red line = international border</b><br><small>Borders come from a public map library and are approximate; India’s official boundary (Jammu and Kashmir, Ladakh, Arunachal) may differ.</small>';
 if(k[1])k[1].innerHTML='<b>Thick line = international border</b> · <span class="k" style="color:#7a5230">▲</span> mountain or peak · <span class="k" style="color:#2f7fd0">━</span> river · <span class="k" style="color:#2f7fd0">●</span> lake · coloured circles = main natural regions (rough)'}
function draw(box,code){
 const W=Math.max(300,Math.min(box.clientWidth||600,760)),H=Math.round(W*(ASP[code]||0.8));
 const world=g('worldLow'),reg=g(FILE[code]);
 if(!world||!reg){box.querySelector('.mapmsg').textContent='नक़्शा लोड नहीं हो सका।';return}
 const wf=world.features.map(rewind),me=wf.find(f=>f.id===code),rf=reg.features.map(rewind);
 const FIT=code==='LK'?{type:'MultiPoint',coordinates:[[78.6,5.8],[82.1,10.6]]}:(me||{type:'FeatureCollection',features:rf});
 const pr=proj(code,FIT,W,H),path=d3.geoPath(pr),d=C[code];
 const xy=(lo,la)=>pr([lo,la]);
 const pc=proj(code,FIT,W,H).clipExtent([[16,14],[W-16,H-10]]),pathC=d3.geoPath(pc);
 const nbLabels=(()=>{let memo=null;return()=>{if(memo!==null)return memo;
   // grid of cells; each cell gets the neighbour containing it; label goes in the cell deepest inside that neighbour
   const S=Math.max(14,Math.round(W/40)),cols=Math.ceil(W/S),rows=Math.ceil(H/S),own=new Array(cols*rows).fill(null);
   const cand=wf.filter(f=>f.id!==code&&pathC.area(f)>60);
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i*S+S/2,y=j*S+S/2;if(x<20||x>W-20||y<16||y>H-12)continue;const ll=pr.invert([x,y]);if(!ll)continue;
     if(me&&d3.geoContains(me,ll)){own[j*cols+i]='@';continue}
     for(const f of cand){if(d3.geoContains(f,ll)){own[j*cols+i]=f.id;break}}}
   const dist=new Array(cols*rows).fill(0),q=[];
   own.forEach((v,k)=>{const i=k%cols,j=(k-i)/cols;const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const ii=i+a,jj=j+b;return ii<0||jj<0||ii>=cols||jj>=rows||own[jj*cols+ii]!==v});if(v&&v!=='@'&&edge){dist[k]=1;q.push(k)}});
   for(let h=0;h<q.length;h++){const k=q[h],i=k%cols,j=(k-i)/cols;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=cols||jj>=rows)continue;const kk=jj*cols+ii;if(own[kk]===own[k]&&!dist[kk]){dist[kk]=dist[k]+1;q.push(kk)}}}
   const best={};own.forEach((v,k)=>{if(!v||v==='@')return;if(!best[v]||dist[k]>best[v][1])best[v]=[k,dist[k]]});
   let o='';for(const f of cand){const b=best[f.id];if(!b)continue;const i=b[0]%cols,j=(b[0]-i)/cols;const t=(box.dataset.lang==='en'?'':HN[f.id])||(f.properties&&f.properties.name)||'';
     if(t)o+=lbl(i*S+S/2,j*S+S/2+4,t,b[1]>=4?'nbl big':'nbl')}
   return memo=o}})();
 const inView=([x,y])=>x>14&&x<W-14&&y>12&&y<H-8;
 const lbl=(x,y,t,cls)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}">${esc(t)}</text>`;
 // ---- political
 let s=`<svg viewBox="0 0 ${W} ${H}" class="mapsvg"><rect width="${W}" height="${H}" class="sea"/>`;
 wf.forEach(f=>{if(f.id!==code)s+=`<path d="${path(f)||''}" class="nb"/>`});
 const pal=['#f6d9a8','#cfe7c4','#f3c7c9','#cbdcf2','#e8d3f0','#f6e8a8','#c9ece6','#f2d6c2'];
 const RB=rf.map(f=>`<path d="${path(f)||''}" class="border"/>`).join('');s+=RB;
 rf.forEach((f,i)=>{s+=`<path d="${path(f)||''}" fill="${pal[i%pal.length]}" class="rg"><title>${esc(f.properties.name||'')}</title></path>`});
 s+=nbLabels();
 rf.forEach(f=>{const a=path.area(f);if(a>(rf.length>30?2600:1400)){const c=path.centroid(f);if(inView(c))s+=lbl(c[0],c[1]+3,f.properties.name,'rgl')}});
 d.seas.forEach(([t,lo,la])=>{const p=xy(lo,la);if(p&&inView(p))s+=lbl(p[0],p[1],t,'seal')});
 d.cities.forEach(([t,lo,la])=>{const p=xy(lo,la);if(p&&inView(p))s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3" class="city"/>`+lbl(p[0]+5,p[1]-4,t,'cityl')});
 {const [t,lo,la]=d.cap,p=xy(lo,la);s+=`<path d="${d3.symbol(d3.symbolStar,90)()}" transform="translate(${p[0]},${p[1]})" class="cap"/>`+lbl(p[0]+7,p[1]-6,t+' (राजधानी)','capl')}
 s+='</svg>';
 // ---- physical
 let q=`<svg viewBox="0 0 ${W} ${H}" class="mapsvg"><rect width="${W}" height="${H}" class="sea"/>`;
 wf.forEach(f=>{if(f.id!==code)q+=`<path d="${path(f)||''}" class="nb"/>`});
 q+=RB+rf.map(f=>`<path d="${path(f)||''}" class="land"/>`).join('');
 const ZC={sand:'#ecd08a',hill:'#c79a62',plain:'#a9d48f',forest:'#4f9a5a',low:'#8fc7a8',rock:'#b5532a'};
 (d.zones||[]).forEach(([t,lo,la,k])=>{const p=xy(lo,la);if(!p)return;const r=k==='rock'?6:Math.max(26,W*0.07);
   q+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${k==='rock'?r:r*1.5}" ry="${r}" fill="${ZC[k]}" class="zone${k==='rock'?' rock':''}"/>`});
 (d.ranges||[]).forEach(([t,pts])=>{const line=d3.line()(pts.map(([a,b])=>xy(a,b)));q+=`<path d="${line}" class="range"/>`;
   pts.forEach(([a,b],i)=>{if(i%1===0){const p=xy(a,b);q+=`<path d="M${p[0]-5},${p[1]+4}L${p[0]},${p[1]-5}L${p[0]+5},${p[1]+4}Z" class="mtn"/>`}})});
 const RF=d.reef?(typeof d.reef[0]==='string'?d.reef:['ग्रेट बैरियर रीफ़',d.reef]):null;if(RF){q+=`<path d="${d3.line()(RF[1].map(([a,b])=>xy(a,b)))}" class="reef"/>`}
 (d.rivers||[]).forEach(([t,pts])=>{q+=`<path d="${d3.line().curve(d3.curveCatmullRom)(pts.map(([a,b])=>xy(a,b)))}" class="river"/>`});
 (d.lakes||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);q+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" class="lake"/>`});
 (d.volc||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);q+=`<path d="M${p[0]-5},${p[1]+5}L${p[0]},${p[1]-5}L${p[0]+5},${p[1]+5}Z" class="volc"/>`});
 (d.mts||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);q+=`<path d="M${p[0]-5},${p[1]+5}L${p[0]},${p[1]-6}L${p[0]+5},${p[1]+5}Z" class="peak"/>`});
 q+=nbLabels();
 // labels on top
 (d.mts||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);if(inView(p))q+=lbl(p[0]+7,p[1]+4,t,'rl')});
 (d.zones||[]).forEach(([t,lo,la,k])=>{const p=xy(lo,la);if(p&&inView(p))q+=lbl(p[0],p[1]+(k==='rock'?16:4),t,'zl')});
 (d.ranges||[]).forEach(([t,pts])=>{const m=pts[Math.floor(pts.length/2)],p=xy(m[0],m[1]);if(inView(p))q+=lbl(p[0]+8,p[1],t,'rl')});
 (d.rivers||[]).forEach(([t,pts])=>{if(!t)return;const m=pts[Math.floor(pts.length/2)],p=xy(m[0],m[1]);if(inView(p))q+=lbl(p[0]+6,p[1]-6,t,'rvl')});
 (d.lakes||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);if(inView(p))q+=lbl(p[0]+7,p[1]+4,t,'rvl')});
 (d.volc||[]).forEach(([t,lo,la])=>{const p=xy(lo,la);if(inView(p))q+=lbl(p[0]+7,p[1]+4,t+' (ज्वालामुखी)','rl')});
 d.seas.forEach(([t,lo,la])=>{const p=xy(lo,la);if(p&&inView(p))q+=lbl(p[0],p[1],t,'seal')});
 if(RF){const p=xy(...RF[1][1]);q+=lbl(p[0]+8,p[1]-6,RF[0],'rl')}
 {const [t,lo,la]=d.peak,p=xy(lo,la);q+=`<path d="M${p[0]-7},${p[1]+6}L${p[0]},${p[1]-8}L${p[0]+7},${p[1]+6}Z" class="peak"/>`+lbl(p[0]+9,p[1]+4,t,'pkl')}
 q+='</svg>';
 box.innerHTML=`<div class="maptabs"><button class="on" data-m="pol">राजनीतिक नक़्शा</button><button data-m="phy">भौतिक नक़्शा</button></div>
  <div class="mapv" data-m="pol">${s}<p class="mapkey"><span class="k cap">★</span> राजधानी · <span class="k city">●</span> बड़े शहर · रंगीन हिस्से = राज्य/प्रांत (छूकर नाम देखें) · स्लेटी = पड़ोसी देश · <b>मोटी लाल-काली रेखा = अंतरराष्ट्रीय सीमा</b>, पतली स्लेटी रेखा = दूसरे देशों के बीच सीमा<br><small>सीमाएँ एक सार्वजनिक नक़्शा-लाइब्रेरी से हैं और अनुमानित हैं; भारत की आधिकारिक सीमा (जम्मू-कश्मीर, लद्दाख, अरुणाचल) इससे अलग हो सकती है।</small></p></div>
  <div class="mapv" data-m="phy" hidden>${q}<p class="mapkey"><b>मोटी रेखा = अंतरराष्ट्रीय सीमा</b> · <span class="k" style="color:#7a5230">▲</span> पर्वत/चोटी · <span class="k" style="color:#2f7fd0">━</span> नदी · <span class="k" style="color:#2f7fd0">●</span> झील/जलप्रपात · रंगीन घेरे = मरुस्थल, पठार, मैदान, वन (मुख्य भौतिक क्षेत्र मोटे तौर पर दिखाए गए हैं)</p></div>`;
 box.querySelectorAll('.maptabs button').forEach(b=>b.onclick=()=>{box.querySelectorAll('.maptabs button').forEach(x=>x.classList.toggle('on',x===b));
  box.querySelectorAll('.mapv').forEach(v=>v.hidden=v.dataset.m!==b.dataset.m)});
}
async function show(box){
 if(box.dataset.done)return;box.dataset.done=1;box.innerHTML='<p class="mapmsg">'+(box.dataset.lang==='en'?'Loading map…':'नक़्शा लोड हो रहा है…')+'</p>';
 const code=box.dataset.c;
 try{await Promise.all([window.d3?0:load(LIB.d3),imp('worldLow'),imp(FILE[code])]);draw(box,code);if(box.dataset.lang==='en')toEn(box)}
 catch(e){box.innerHTML='<p class="mapmsg">'+(box.dataset.lang==='en'?'The map could not load. Check the internet connection.':'नक़्शा लोड नहीं हो सका — इंटरनेट से नक़्शे की फ़ाइल नहीं मिली।')+'</p>';box.dataset.done=''}
}
function check(){document.querySelectorAll('#report .pane.on .maps').forEach(b=>{if(b.offsetParent&&b.getBoundingClientRect().top<innerHeight*1.6)show(b)})}
let _mq;addEventListener('scroll',()=>{clearTimeout(_mq);_mq=setTimeout(check,150)},{passive:true});addEventListener('hashchange',()=>setTimeout(check,200));
document.addEventListener('click',()=>setTimeout(check,60));addEventListener('keydown',()=>setTimeout(check,60));
document.addEventListener('touchend',()=>setTimeout(check,120),{passive:true});
setTimeout(check,300);document.addEventListener('tg-body',()=>setTimeout(check,60));
})();
