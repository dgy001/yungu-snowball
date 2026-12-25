import * as T from 'three'
const panel=new T.PlaneGeometry()
const color=['#4a6367','#c58152','#394862','#689889','#c8b19a','#a38475']
export function groupWork(v,{box,part,tube,detail,rounded}){
  const y=.733,t=v*1.26
  function exercise(z,angle){
    const x=.142+.048*Math.cos(t+z)
    box(color[v],x,y+.011,z,.285,.019,.213,2,0,angle)
    box('#eeeae0',x,y+.013,z,.278,.014,.209,0,0,angle)
    detail(true)
    part(panel,'#fff',x,y+.021,z,.204,.273,1,312+(v*7+3)%16,-Math.PI/2,angle+Math.PI/2)
    detail(false)
  }
  if(v===0||v===2){
    const c=v?'#797b7c':'#49505c'
    part(rounded,c,.199,y+.013,-.313,.237,.021,.339,5)
    box('#2c3034',.229,y+.026,-.313,.119,.006,.313,5)
    box('#53595d',.329,y+.126,-.313,.012,.218,.337,5,0,0,-.16)
    box('#151919',.321,y+.125,-.313,.006,.212,.335,0,0,0,-.16)
    part(panel,'#fff',.316,y+.124,-.313,.314,.189,1,304+v,-.16,-Math.PI/2)
    detail(true)
    box('#bdbdbc',.123,y+.024,-.313,.065,.005,.111,5)
    for(let j=0;j<5;j++)box(c,.187+.021*j,y+.029,-.313,.004,.002,.295)
    detail(false)
  }else if(v===3){
    part(rounded,'#427377',.194,y+.036,-.321,.123,.071,.275,2)
    box('#293d43',.194,y+.071,-.321,.011,.006,.253)
    box('#b8a89b',.181,y+.075,-.249,.033,.003,.013,5)
    detail(true)
    for(const s of [-1,1])box(s>0?'#d09246':'#375572',.075,y+.007,-.365+s*.03,.014,.013,.181,0,0,.143)
    detail(false)
  }else exercise(-.341,.209*Math.sin(t))
  if(v!==5)exercise(.235,.203*Math.cos(2*t))
  if(v===1||v===4){
    tube(color[v],.348,y+.11,.486,.079,.221,5)
    tube('#303c40',.348,y+.222,.486,.077,.036)
    tube('#d1c8b8',.348,y+.203,.486,.081,.013,5)
  }
  if(v===1||v===3||v===5){
    detail(true)
    box('#f6eedb',.159,y+.006,.511,.161,.011,.142,0,0,-.17)
    box('#4a676c',.15,y+.017,.516,.017,.012,.162,0,0,.298)
    detail(false)
  }
}
