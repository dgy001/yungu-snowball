// Bench furniture seen in the school's indoor FPV pass. One reusable
// prototype per bench; even at a distance the roller bases, stems, worktop,
// sink, uprights and equipment remain. Only fittings and labels are fine.
import * as T from 'three'
const enamel='#f5f3e9',shell='#e0dfd7',accent='#264591',lip='#25262c',rubber='#24252c',steel='#a7afb0'
const nozzle=new T.CylinderGeometry(.32,.5,1,16)
const axle=new T.CylinderGeometry(.5,.5,1,10).rotateX(Math.PI/2)
const rim=new T.TorusGeometry(.161,.009,5,22).rotateX(Math.PI/2)
export const scienceTypes = new Set(['canopy','hood','windowLab','chemistry','optics','cassette','panelLight'])
export function scienceParts(type,v,{box,part,tube,rounded,detail}){
  if(type==='panelLight'){
    box('#999c97',0,-.008,0,1.213,.022,.613,5)
    box('#fbf9f2',0,-.019,0,1.194,.015,.597)
    box('#fff9ef',0,-.029,0,1.144,.012,.549,3)
    return
  }
  if(type==='cassette'){
    part(rounded,'#e3e1da',0,-.036,0,.954,.09,.954)
    part(rounded,'#75756c',0,-.079,0,.842,.03,.842)
    part(rounded,'#f2f0e8',0,-.096,0,.68,.04,.68)
    detail(true)
    for(let s=-11;s<=11;s++)box('#bfbfb7',.027*s,-.117,0,.011,.007,.587)
    for(const s of [-1,1])for(const r of [0,1])
      box('#edece5',r?s*.393:0,-.101,r?0:s*.393,r?.044:.73,.022,r?.73:.044)
    return
  }
  if(type==='canopy'){
    // A transverse service raft joins two work islands; both vertical pipes
    // terminate on the underside of the ceiling, at 3.344 m.
    box('#c7c3b7',0,3.217,0,.57,.258,4.89)
    box('#ece6da',0,2.96,0,1.314,.285,5.208)
    box('#aaa496',0,2.815,0,1.276,.034,5.14,5)
    box('#dfdcd2',0,2.804,0,1.189,.015,5.064,5)
    for(const s of [-1,1]){
      box('#fff9e9',0,2.798,1.74*s,.194,.017,1.275,3)
      for(const k of [-1,1]){
        const z=s*1.74
        tube(shell,k*.384,2.497,z,.079,.603)
        tube(steel,k*.384,2.754,z,.125,.091,5)
        box(enamel,k*.215,2.154,z,.427,.091,.095)
        for(const x of [k*.384,k*.046])part(axle,steel,x,2.157,z,.136,.147,.136,5)
        tube(enamel,k*.044,2.051,z,.077,.186)
        part(nozzle,'#b2b3ac',k*.044,1.957,z,.188,.122,.188,5)
        tube('#606362',k*.044,1.895,z,.184,.018,5)
        detail(true)
        tube('#303439',k*.044,1.884,z,.143,.009)
        for(const l of [-1,1])part(axle,'#6b7070',k*.384,2.155,z+l*.074,.041,.012,.041,5)
        detail(false)
      }
    }
    return
  }
  if(type==='hood'){
    box('#7a7e7f',.333,.046,0,.607,.09,1.21)
    box(shell,.376,.487,0,.715,.811,1.232)
    for(const s of [-1,1]){
      box(enamel,.734,.466,s*.308,.028,.76,.61,7)
      box(accent,.748,.786,s*.308,.012,.069,.6,5)
      box('#1d2443',.754,.795,s*.308,.006,.024,.581)
      box(enamel,.373,1.42,s*.581,.732,1.128,.074,7)
      box(steel,.711,1.417,s*.541,.037,1.145,.031,5)
    }
    box(lip,.402,.878,0,.667,.043,1.115)
    box('#cac9be',.097,1.411,0,.177,1.117,1.107)
    for(const h of [1.239,1.774])box('#6d7676',.195,h,0,.024,.013,1.107,5)
    box('#c3ccc8',.206,1.587,0,.039,.021,1.076,5)
    box(enamel,.335,2.279,0,.651,.663,1.233,7)
    box('#f0ede5',.7,2.251,0,.094,.581,1.238)
    box('#686c69',.706,1.496,0,.049,.052,1.096,5)
    box('#555952',.695,1.733,0,.041,.458,.013,5)
    box('#fff9ed',.427,1.939,0,.182,.017,1.018,3)
    tube('#d2cebe',.357,2.97,0,.334,.748)
    for(const y of [2.672,3.223])tube(shell,.357,y,0,.381,.079,5)
    detail(true)
    for(let j=0;j<4;j++)for(let s=-8;s<=8;s++)
      box('#747a7b',.749,2.018+.015*j,s*.063,.005,.006,.052)
    for(const s of [-1,1]){
      box('#67655e',.746,1.695,s*.581,.022,.127,.049)
      box('#e2e6d8',.759,1.701,s*.581,.007,.07,.031,4)
      box('#525551',.755,.936,s*.58,.02,.076,.058)
      part(axle,s===1?'#bd5949':'#4b74a7',.767,.938,s*.578,.039,.029,.04,0,0,Math.PI/2)
    }
    return
  }
  if(type==='windowLab'){
    box('#787b7d',.213,.036,0,.363,.072,1.214)
    box(shell,.224,.447,0,.432,.779,1.218)
    box(lip,.237,.855,0,.474,.036,1.219)
    for(let j=-1;j<=1;j++){
      const z=j*.405
      box(enamel,.441,.446,z,.038,.766,.399,7)
      box('#586167',.461,.435,z,.009,.584,.264,5)
      box('#738284',.468,.434,z,.006,.57,.248,5)
      box(accent,.469,.768,z,.005,.043,.364)
      detail(true)
      for(const s of [-1,1])box('#879090',.472,.31+s*.165,z,.005,.012,.238,5)
      detail(false)
    }
    return
  }
  const tech=type==='chemistry'
  box('#696963',0,.044,0,.479,.087,1.51)
  box(shell,0,.417,0,.524,.692,1.606)
  box('#e3e1d7',0,.749,0,1.045,.143,1.65)
  box(lip,0,.826,0,1.141,.042,1.75)
  if(!tech)box(enamel,0,.846,0,1.136,.009,1.745,7)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      box(enamel,s*.263,.392,k*.402,.028,.604,.793,7)
      box('#a5aaa9',s*.276,.632,k*.404,.009,.021,.153,5)
    }
    box(tech?'#d4d1c6':accent,s*.524,.754,0,.021,.073,1.62,5)
    box(tech?'#918f8a':'#1e3768',s*.534,.763,0,.006,.021,1.604)
    box(enamel,0,.442,s*.805,.543,.712,.044,7)
    box('#bab9ae',0,.431,s*.829,.007,.678,.004)
    if(s===1){
      box('#233f7c',-.052,.558,.845,.193,.312,.022,2,0,0,.08)
      box('#3a60a1',-.047,.56,.861,.141,.321,.013,2,0,0,-.14)
      part(axle,steel,-.048,.718,.859,.034,.036,.034,5)
    }
  }
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*.711,z=k*.404
    part(rounded,rubber,x,.505,z,.342,.057,.353)
    part(rounded,rubber,x+.145*s,.579,z,.057,.137,.291,0,0,0,-s*.145)
    tube('#404247',x,.159,z,.061,.196,5)
    tube(steel,x,.355,z,.044,.265,5)
    part(rim,'#42464c',x,.194,z,1,1,1,5)
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5
      box(rubber,x+.092*Math.cos(a),.082,z-.092*Math.sin(a),.201,.029,.034,5,0,a,.09)
      detail(true)
      part(axle,rubber,x+.181*Math.cos(a),.036,z-.181*Math.sin(a),.069,.048,.069,0,0,a)
      detail(false)
    }
  }
  if(tech){
    box('#c8c7bf',0,1.021,0,.172,.351,1.332,5)
    box('#f7f6f1',0,1.196,0,.179,.028,1.34)
    for(const s of [-1,1]){
      for(let k=0;k<3;k++)box('#878987',s*.087,1.097-k*.048,0,.012,.008,1.309,5)
      tube(steel,.043*s,1.228,-.618,.023,.153,5)
      box('#6b777d',s*.089,1.002,s*.336,.009,.087,.181,5)
      box('#3b4d54',s*.095,1.003,s*.337,.006,.048,.112)
    }
  }else{
    for(const s of [-1,1]){
      box(enamel,0,.946,s*.627,.057,.206,.061,7)
      box('#72766e',0,.853,s*.627,.353,.008,.264)
      box('#2c3334',0,.86,s*.627,.321,.008,.237)
      const x=s*.218,z=s*.393
      part(rounded,'#c5c5be',x,.881,z,.179,.055,.16)
      box(enamel,x-s*.055,1.023,z,.054,.265,.069)
      box('#373638',x,.953,z,.134,.014,.157)
      part(rounded,enamel,x,1.121,z,.143,.064,.112)
      tube('#34393a',x+s*.053,1.071,z,.027,.071)
      part(rounded,lip,x,1.252,z,.051,.222,.319)
      box('#526b79',x+s*.026,1.251,z,.005,.192,.279,4)
      detail(true)
      box('#e0e5d6',x+s*.029,1.304,z,.002,.018,.224,4)
      for(let j=-1;j<2;j++)
        part(axle,'#242a2a',x+s*.034,1.099,z+j*.037,.017,.087,.017,0,0,-s*.68)
      part(axle,'#313336',x-s*.036,.997,z,.049,.095,.049)
      detail(false)
    }
    box(enamel,0,1.011,0,.07,.048,1.314)
  }
}
