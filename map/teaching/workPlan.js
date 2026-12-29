// Footprints for the floor contact pass. Solid heights below distinguish
// the desk top, the screen, the chair and the drawers from knee space.
export const footprints={
  bookCart:[.519,.606],
  gallerySeat:[.59,3.24],
  carrel:[1.255,1.748],windowBox:[.398,1.012],
  conference:[2.235,3.883],upright:[1.373,1.545],island:[2.01,1.75],library:[.396,1.884],tea:[.576,1.19],settee:[.788,1.91],
  lounge:[.708,.68],instructor:[1.072,1.29],console:[.45,1.66],copier:[.549,.591],presentation:[.51,1.54]
}
export function workVolumes(kind,box) {
  if(kind==='gallerySeat'){
    box(0,0,.576,3.24,.068,.463)
    box(0,0,.476,3.15,0,.071)
    box(-.249,0,.088,3.24,.46,.919)
    for(const z of [-.978,0,.978])box(-.285,z,.073,.746,1.206,2.093)
  }else if(kind==='carrel'){
    box(-.592,0,.103,1.748,0,2.064)
    box(-.302,0,.605,1.748,.685,.756)
    box(-.432,0,.321,1.748,1.634,2.064)
    box(-.31,-.675,.53,.382,.022,.699)
    box(-.272,.847,.42,.037,.029,.706)
    box(.165,.13,.392,.406,.394,.474)
    box(.36,.13,.07,.431,.46,.853)
  }else if(kind==='windowBox'){
    box(0,0,.398,1.012,0,.48)
  }else if(kind==='upright'){
    box(-.413,0,.425,1.54,0,1.272)
    box(-.107,0,.306,1.54,.619,.829)
    box(.452,0,.365,.723,.411,.496)
    for(const s of [-1,1]){
      box(-.031,.729*s,.09,.074,0,.679)
      box(.452,.302*s,.32,.052,0,.431)
    }
  }else if(kind==='conference'){
    box(0,0,1.207,3.88,.663,.77)
    for(const s of [-1,1]){
      box(0,s*1.349,1.015,.096,0,.705)
      for(const z of [-1.391,-.463,.463,1.391]){
        box(s*.832,z,.457,.464,.385,.464)
        box(s*1.058,z,.089,.472,.456,.959)
      }
    }
  }else if(kind==='library'){
    box(0,0,.396,1.884,0,2.06)
  }else if(kind==='console'){
    box(0,0,.45,1.66,0,.758)
  }else if(kind==='bookCart'){
    for(const s of [-1,1])box(0,s*.284,.49,.035,.09,.93)
    for(const base of [.145,.538])box(0,0,.466,.561,base-.033,base+.317)
    box(0,0,.518,.606,.881,.916)
  }else if(kind==='copier'){
    box(0,0,.549,.591,0,1.052)
  }else if(kind==='settee'){
    box(0,0,.786,1.91,0,.454)
    box(-.287,0,.203,1.91,.439,.912)
    for(const s of [-1,1])box(0,.884*s,.764,.139,.437,.654)
  }else if(kind==='lounge'){
    box(0,0,.67,.667,.385,.480)
    box(-.258,0,.152,.65,.466,.863)
    for(const s of [-1,1])box(0,s*.29,.522,.074,.43,.681)
  }else if(kind==='tea'){
    box(0,0,.573,1.184,.367,.419)
    for(const s of [-1,1])box(0,s*.47,.487,.068,.014,.37)
  }else if(kind==='presentation'){
    box(-.02,0,.081,1.521,1.017,1.899)
    for(const s of [-1,1]){
      box(.035,s*.321,.052,.078,.075,1.364)
      box(0,s*.321,.508,.07,.011,.09)
    }
    box(-.064,0,.264,.673,.553,.587)
  }else if(kind==='island'){
    box(0,0,1.332,1.71,.664,.747)
    box(0,0,.023,1.706,.745,1.24)
    box(0,0,.294,1.71,1.209,1.244)
    for(const s of [-1,1]){
      box(s*.362,s*.617,.499,.393,.031,.676)
      box(s*.55,-s*.763,.057,.062,0,.699)
      box(s*.089,s*.656,.172,.352,.744,1.213)
      box(s*.239,-s*.149,.065,.572,.863,1.207)
      box(s*.784,-s*.134,.364,.389,.407,.475)
      box(s*.97,-s*.146,.085,.419,.45,1.033)
    }
  }else if(kind==='instructor'){
    box(0,0,.627,1.26,.688,.769)
    for(const s of [-1,1])box(0,s*.518,.081,.064,.03,.744)
    box(.383,.148,.358,.388,.415,.47)
    box(.59,.148,.066,.418,.459,.859)
    box(-.011,-.197,.061,.355,.769,.984)
  }
}
