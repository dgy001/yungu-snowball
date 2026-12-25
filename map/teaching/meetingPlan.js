// Inferred meeting layouts for short suites with a single shared entrance.
// Each run is a continuous 1.16 m wide table assembled in 4-seat sections.
// Local space key, centre, axis, section count, display, optional credenza.
export const meetings=new Map([
 [1015,[9.61,-205.56,0,2,[9.61,-207.56,3],[4.39,-205.39,0]]],
 [1058,[82.29,-120.87,1,2,[77.25,-121.32,2]]],
 [1059,[9.08,-121.71,1,3,[12.73,-121.41,0],[5.45,-121.42,0]]],
 [1096,[72.02,-45.06,1,3,[69.31,-44.91,2]]],
 [4004,[13.28,-113.74,0,1,[13.88,-111.61,1]]],
 [4013,[61.01,-100.61,1,2,[64.63,-100.54,0],[66.86,-100.31,2]]],
 [1061,[8.33,-111.78,0,2,[8.33,-114.43,3],[6.04,-111.61,0]]],
 [2059,[12.02,-111.78,0,2,[12.1,-114.43,3],[6.04,-111.61,0]]],
 [1069,[8.13,-101.43,0,2,[8.17,-103.79,3],[5.06,-101.52,0]]],
 [2069,[8.13,-101.43,0,2,[8.17,-103.79,3],[5.06,-101.52,0]]],
 [2061,[77.52,-113.15,1,3,[80.84,-113.11,0]]],
 [3011,[77.69,-138.27,1,3,[80.84,-138.24,0]]],
 [3024,[77.41,-112.23,1,2,[80.86,-112.72,0]]],
 [4010,[61.39,-106.41,0,2,[61.38,-109.13,3],[65.52,-106.68,2]]],
 [4011,[9.78,-102.26,0,2,[9.20,-105.29,3],[5.64,-102.09,0]]]
])
export function meetingLayout(id,items){
 const [x,z,q,count,screen,cabinet]=meetings.get(id)
 const result=items.filter(([k])=>k==='light'||k==='shade'||k==='clock'||k==='sofa')
 for(let i=0;i<count;i++){
   const offset=(i-(count-1)/2)*1.616
   result.push(['meeting',x+(q?offset:0),z+(q?0:offset),q])
 }
 result.push(['presentation',...screen])
 if(cabinet)result.push(['console',...cabinet])
 return result
}
