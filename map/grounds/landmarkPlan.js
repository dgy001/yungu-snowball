// Local props replace individual seasonal piles. Coordinates are the old
// cover centres unless a competition layout needs the clear area beside it.
// +Z is the front, turns are clockwise in plan. Floors are explicit so the
// same footprint never inherits an object on a roof or the garage below.
import {textileEdges} from '../sports/prizePlan.js'
export const sites = [
  // Set the cabinet against the solid pier (X 75.588), clear of the
  // -85.235 doorway and of the view through the -81 glass panel.
  ['honours',75.266,.004,-83.014,1],
  ['fieldGuide',108.75,-.137,-215.5,0],['optics',106.4,-.137,-217.58,-1],['buoy',113.28,-.055,-213.5,1],
  ['football',26.6,.044,-3.48,1],['discs',17.1,.044,5.56,-1],
  ['grips',30,-.015,-190.1,0],['skates',20,-.046,-192.85,-1],
  ['nursery',30,23.482,-116,0],['coldframe',43,23.61,-108,1],
  ['veggies',22,23.61,-109,-1],['flowers',49,23.48,-117,0],
  ['blocks',90,9.853,-59,-1],['blocksTall',103,10,-53,1],
  ['oars',147,-.071,-46,-1],['boat',161,-.071,-41,1],
  ['bikes',191,.112,14,-1],['cycles',201,.112,20,1],['cases',199,.112,24,-1],
  ['band',98.5,-.068,-127,-1],['piano',98.5,-.067,-124.213,-1],
  ['drums',98.5,-.068,-130.118,-1],
  ['wind',95,11.095,28,-1],['solar',107,7.973,34,0],
  ['bar',15,.047,-57,1],['hurdles',4,.047,-51,1],['cones',2,.047,-59,0],
  ['time',16,.047,57,-1],['podium',9,.047,50,-1],['blocksStart',4,.047,50,0],
  ['rover',40,-.255,-140,-1],['pit',27,-.17,-135,-1]
].map(([key,x,y,z,q])=>({key,x,y,z,q}))
const coordinates=new Set(['75.43,-81.306','107.5,-124','98,-141',...sites.map(s=>s.x+','+s.z)])
export const retained=([x,z])=>!coordinates.has(x+','+z)
export const position=(s,u,h,v)=>{
  const straight=Number.isInteger(s.q)
  const a=straight?[1,0,-1,0][s.q&3]:Math.cos(s.q*Math.PI/2)
  const b=straight?[0,1,0,-1][s.q&3]:Math.sin(s.q*Math.PI/2)
  return [s.x+u*a-v*b,s.y+h,s.z+v*a+u*b]
}
export function landmarkVolumes(){
  const out=textileEdges.slice()
  for(const s of sites){
    function box(x,y,z,w,h,d){
      const [u,v,t]=position(s,x,y,z)
      if(s.q&1)[w,d]=[d,w]
      out.push({type:'collider',min:[u-w/2,v,t-d/2],max:[u+w/2,v+h,t+d/2]})
    }
    switch(s.key){
      case 'honours':box(0,0,0,2.795,2.132,.594);break
      case 'fieldGuide':
        for(const a of [-1,1])box(a*1.177,-.034,0,.158,2.282,.169)
        box(0,.717,0,2.352,1.324,.131)
        box(0,2.158,0,2.852,.158,.841)
        break
      case 'optics':
        box(0,0,0,.756,.453,.736)
        box(0,.413,0,.31,.93,.268)
        box(0,1.334,0,.421,.244,.733)
        break
      case 'buoy':
        box(0,0,-.094,.52,.127,.315)
        for(const a of [-1,1])box(.273*a,.124,-.011,.142,1.353,.196)
        for(const h of [.677,1.43])box(0,h-.074,0,.545,.161,.177)
        break
      case 'football':case 'discs':
        box(0,.052,0,1.662,1.04,.943)
        box(0,1.082,0,1.437,.162,.703)
        break
      case 'grips':
        box(0,0,0,2.489,.219,1.69)
        box(0,.214,0,2.171,.811,1.256)
        box(0,1.023,0,1.896,.682,.925)
        box(0,1.694,0,1.465,.326,.662); break
      case 'skates':
        box(0,0,0,1.91,1.464,.882);break
      case 'nursery':case 'coldframe':
        box(0,-.085,0,2.864,.79,1.635)
        if(s.key==='nursery'){
          for(const a of [-1,1])box(a*1.315,.69,0,.103,1.229,.154)
          box(0,.73,0,2.694,1.05,.21)
        }else{
          for(let i=0;i<7;i++)box(0,.702,.9-i*.264-.131,2.789,.336+i*.087,.245)
        }
        break
      case 'flowers':case 'veggies':box(0,-.05,0,2.034,.755,1.024);break
      case 'blocks':case 'blocksTall':
        box(0,-.092,0,1.982,.832,1.029)
        box(-.352,.727,0,1.02,s.key==='blocks'?.39:.658,.748)
        box(.539,.727,.083,.612,.502,.51);break
      case 'oars':
        box(0,0,0,2.108,.492,.821)
        for(let i=-2;i<=2;i++)box(i*.406,.472,0,.109,2.196,.102)
        for(const y of [.61,1.67])box(0,y,0,2.061,.096,.17)
        for(let i=-2;i<=2;i++)box(i*.406,2.127,0,.212,.565,.082)
        break
      case 'boat':
        box(0,0,0,4.364,.433,1.278)
        for(const a of [-1,1])box(a*1.616,.41,-.521,.107,1.22,.122)
        for(const h of [.608,1.203]){
          box(0,h,0,3.783,.355,.705)
          for(const a of [-1,1])box(a*2.3,h+.09,0,.773,.213,.324)
        }
        break
      case 'bikes':case 'cycles':
        for(const k of [-1,0,1]){
          box(k*.762,0,0,.273,.787,1.736)
          box(k*.762,.72,.45,.567,.356,.394)
          box(k*.762,.72,-.26,.232,.229,.186)
        }
        box(0,.06,.551,2.264,.315,.152);break
      case 'cases':
        box(0,0,0,1.577,.847,.441)
        for(let i=-1;i<=1;i++)box(i*.534,.832,-.114,.198,.337,.042);break
      case 'band':
        box(0,.015,0,3.19,.234,1.54)
        for(const a of [-1,1])box(a*1.196,.239,-.18,.643,1.44,.695)
        box(0,.239,-.19,1.498,.796,.583)
        box(.095,.975,.265,.083,.556,.08)
        box(-.428,.238,.49,.045,1.385,.045)
        break
      case 'drums':
        box(0,-.03,0,2.819,.235,1.922)
        box(0,.197,.2,.765,1.141,.78)
        for(const a of [-1,1]){
          box(a*.689,.179,.045,.442,.884,.516)
          box(a*1.043,.20,.124,.076,1.407,.076)
          box(a*1.043,1.53,.124,.522,.057,.475)
        }
        break
      case 'piano':
        box(0,.758,0,1.616,.193,.486)
        box(0,.056,-.084,.954,.698,.125)
        box(-1.072,.012,0,.497,1.486,.513);break
      case 'wind':
        box(0,-.263,0,1.585,1.056,1.52)
        box(0,.773,0,.146,3.562,.146);break
      case 'solar':
        for(let j=0;j<5;j++)box(0,-.478,(j-2)*.336,1.947,1.772-j*.111,.323)
        break
      case 'bar':
        box(0,0,-.26,3.882,.753,1.835)
        for(const a of [-1,1])box(2.06*a,.01,.747,.092,2.265,.109)
        box(0,1.498,.732,4.212,.046,.054);break
      case 'hurdles':
        box(0,.063,0,1.371,.186,1.548)
        for(const a of [-1,1])box(.576*a,.23,-.12,.083,1.044,1.291)
        box(0,1.045,-.14,1.312,.217,1.282);break
      case 'cones':
        for(const a of [-1,1])box(.293*a,.011,0,.312,.623,.311)
        break
      case 'time':
        box(0,0,0,2.11,.269,.75)
        for(const a of [-1,1])box(.891*a,.21,0,.115,.624,.214)
        box(0,.783,0,2.289,1.027,.227);break
      case 'podium':
        for(let j=-1;j<=1;j++)box(j*1.101,0,0,1.082,[.547,.857,.36][j+1],1.06)
        break
      case 'blocksStart':
        box(0,.011,0,1.683,.769,.827);break
      case 'rover':
        box(0,.095,0,1.892,.264,.743)
        box(.72,.312,0,.484,.379,.659)
        box(.147,.317,0,.316,.511,.543)
        box(-.746,.339,0,.154,.541,.583)
        for(const a of [-1,1])for(const b of [-1,1])box(a*.683,.003,b*.477,.364,.416,.141)
        break
      case 'pit':
        box(0,0,0,2.237,.894,1.281)
        for(const a of [-1,1])box(a,.892,-.47,.061,1.799,.064)
        box(0,1.068,-.47,2.014,.91,.057)
        box(0,2.37,0,2.71,.386,1.979);break
      default:throw Error('Missing footprint '+s.key)
    }
  }
  return out
}
