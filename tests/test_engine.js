// Node test for the browser engine: same expectations as python/tests/test_pingala.py.  Run: node tests/test_engine.js
const assert=require('assert'), path=require('path');
const ROOT=path.join(__dirname,'..');
global.PS_METRES=require(path.join(ROOT,'data/metres.json'));
global.PS_KOSHA=require(path.join(ROOT,'data/kosha.json'));
const E=require(path.join(ROOT,'app/js/engine.js')); E.loadMetres(global.PS_METRES);
const L=require(path.join(ROOT,'app/js/laksana.js'));
const S=require(path.join(ROOT,'app/js/sahayaka.js'));
const verses=require('./verses.json'), core=require(path.join(ROOT,'tools/core_laksanas.json')).metres;
let n=0; const t=(name,fn)=>{ fn(); n++; console.log('ok -',name); };
t('scan weights',()=>{ assert.deepStrictEqual(E.parseVerse('या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता').map(E.wstr),['GGGLLGLGLLLGGGLGGLG']); });
t('identify samples',()=>{ for(const v of verses){ const b=E.identify(v.text,1)[0]; assert.strictEqual(b.M.id,v.metre,v.label); assert.strictEqual(Math.round(b.score),v.deviations,v.label); } });
t('diagnosis',()=>{ const v=verses.find(x=>x.label.startsWith('Śārdūla with errors')); assert(E.diagnose(E.identify(v.text,1)[0]).some(h=>h.cat==='textual')); });
t('lakṣaṇas scan in their own metre',()=>{ for(const m of core){ const pat=E.formulaToPattern(m.f||m.ardha[0]); const r=L.readLaksana(m.laksana,m.dev); assert.strictEqual(r.scanned[0].slice(0,-1),pat.slice(0,-1),m.iast); } });
t('lakṣaṇa reader accuracy',()=>{ const ok=core.filter(m=>L.readLaksana(m.laksana,m.dev).decoded===(m.f||m.ardha.join(''))).length; assert(ok>=38,ok);
  const r=L.readLaksana('मन्दाक्रान्ता जलधिषडगैर्म्भौ नतौ ताद्गुरू चेत्','मन्दाक्रान्ता'); assert.strictEqual(r.decoded,'mbnttgg'); assert.deepStrictEqual(r.yati,[4,6,7]); assert(r.agree&&r.yatiOk); });
t('ṇatva and synonyms',()=>{ assert.strictEqual(S.natva('अमरेन'),'अमरेण'); assert(S.synonyms('सूर्यः').some(([f])=>f==='भास्करः')); });
t('repair finds a fit',()=>{ const r=S.suggest('धर्मज्ञश्च कृतज्ञश्च सत्यवाक्यो दृढव्रतः\nरामो राजा सदा देवो वनं गच्छति सूर्यः'); assert.strictEqual(r.target.id,'anustubh'); assert(r.suggestions[0].score===0); });
// Table 1 of the ISCLS 2027 paper: the metre examples quoted in the author's thesis, chapter 4.1. Mattakokila is not in the inventory, by design of the test.
t('Table 1 of the paper',()=>{ const V=[['malini',0,'विविधमणिमयानां सद्मनां दिव्यरोचि'],['upajati',0,'समां तृणीकृत्य वरप्रमत्तः सैन्यं न्यधान्नन्दनपुष्पवाट्याम्'],['drutavilambita',0,'शुचिमुखीपरिवारखगैर्युता'],
  ['puspitagra',0,'मृदुमधुरवचांसि वज्रनाभो\nनिजतनयामुखपङ्कजोद्भवानी'],['praharsini',0,'जातात्वं हिमगिरिजावरप्रसादान्'],['prthvi',0,'श्रुतं गिरिसुतावरेण दनुजाङ्गनैनामवे'],['sragvini',0,'प्रप्रभाभावतीरूपसौन्दर्यम'],
  ['sragdhara',0,'लोकेसर्वत्र यूनोः कुसुमशरकृतः स्नेहपूर्णोऽनुरागः'],['sikharini',0,'नभोभागे तत्र प्रहिणु नयने भो हरिहय'],['vasantatilaka',0,'अङ्गीकृतं दितिसुतेन वचो महर्षेः'],['mandakranta',0,'गच्छत्पुष्पोपवनरुचिरालोलशैवालमाला'],
  ['indravajra',1,'कार्या यथाशक्ति मया पितृणां'],['viyogini',1,'न सहे विरहस्य यातनां\nतव घोशबहुतापदायिनी'],['indravajra',0,'सैन्यं न्यधान्नन्दनपुष्पवाट्याम्\nमृद्वङ्गलीनिस्सृतवारिसेकैः']];
  for(const [id,dev,x] of V){ const b=E.identify(x,1)[0]; assert.strictEqual(b.M.id,id,x+' '+b.M.id); assert.strictEqual(Math.round(b.score),dev,x); }
  assert(E.identify('ईदृशोऽपि लभे तवाभुविसिंहसंहननो युवा',1)[0].score>=1); });
t('Figure 1 of the paper, and the readings of the poem that remove both deviations',()=>{ const b=E.identify('न सहे विरहस्य यातनां\nतव घोशबहुतापदायिनी',1)[0]; assert.deepStrictEqual(b.padas.map(p=>p.mis),[[],[3]]); const h=E.diagnose(b); assert.strictEqual(h.length,2); assert(h.every(x=>x.cat==='textual'));
  assert.strictEqual(E.identify('न सहे विरहस्य यातनां\nतव घोरा बहुतापदायिनी',1)[0].score,0); assert.strictEqual(E.identify('कार्या यथाशक्ति मया पितॄणां',1)[0].score,0); });
t('Vaitālīya needs its ra-la-ga ending',()=>{ const b=E.identify('षड्विषमेऽष्टौ समे कलास्ताश्च समे स्युर्नो निरन्तराः।\nन समात्र पराश्रिता कला वैतालीयेऽन्ते रलौ गुरुः॥',1)[0]; assert.strictEqual(b.M.id,'vaitaliya'); assert(b.score<0.3,b.score); // Vṛttaratnākara's own definition
  const r=E.identify(verses[0].text,8); assert.strictEqual(r[0].M.id,'sardulavikridita'); assert(!r.some(x=>x.M.id==='vaitaliya'&&x.score<3)); });
t('confidence of the hypotheses',()=>{ const c=(id,x)=>E.diagnose(E.identify(x,8).find(r=>r.M.id===id)).map(h=>h.cat+':'+h.conf);
  assert.deepStrictEqual(c('viyogini','न सहे विरहस्य यातनां\nतव घोशबहुतापदायिनी'),['textual:possible','textual:unclear']);
  assert(E.identify('कः खगौघाङचिच्छौजा झाञ्ज्ञोऽटौठीडडण्ढणः',3).every(r=>r.score<=3.5||E.diagnose(r).every(h=>h.conf==='unclear')));
  for(const v of verses) for(const r of E.identify(v.text,8)) for(const h of E.diagnose(r)) assert(['likely','possible','unclear'].includes(h.conf)); });
console.log(`\n${n} tests passed`);
