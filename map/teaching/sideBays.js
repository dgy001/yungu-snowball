// Local survey ids, not school room numbers. Furniture in these recesses
// is inferred. No sanitary equipment on the far side of a solid partition.
// The open side, the window and the clear path matter more than adjacency.
export const sideBays=new Map()
function bay(f,id,label,rect,items){
  sideBays.set(f*1000+id,{label,rect,items})
}
for(const f of [1,2,3]){
  // The opening is ~4 m wide. Leave the whole turn around the services
  // clear. Nothing tall across the east-facing panes or behind the pier.
  bay(f,201,'窗边等候区',[f===1?77.35:77.55,-165.32,84.49,-160.96],[
    ...(f===3?[
      ['settee',81.598,-164.856,1],['lounge',83.012,-163.749,2],
      ['windowBox',79.738,-165.047,1],
    ]:[['gallerySeat',f===1?81.38:80.84,-164.993,1]]),
    ['plant',83.66,-164.84,0],
    ['windowBox',84.158,-163.65,2],['windowBox',84.158,-162.612,2],
    ...(f===2?[]:[['console',83.035,-161.274,3]]),
  ])
  // No west wall or door. Preserve the line down the south gallery.
  bay(f,202,'走廊休息区',[77.38,-153.28,84.44,-148.41],[
    ...(f===2?[
      ['settee',81.415,-152.817,1],['lounge',82.93,-152.14,2],
      ['windowBox',78.811,-153.003,1],['windowBox',79.846,-153.003,1],
    ]:[['gallerySeat',f===1?81.68:80.5,-152.953,1]]),
    ['plant',83.74,-152.69,2],
    ['windowBox',83.831,-151.45,2],['windowBox',83.831,-150.412,2],
    ['console',81.72,-148.65,3],
  ])
}
// On 2F and 5F this same footprint contains WC stalls. On 3F and 4F
// they start south of the wall at -85.26. The window faces west.
for(const f of [2,3])bay(f,209,'阅读角',[59.32,-89.75,65.47,-85.30],[
  ['settee',59.62,-87.714,0],['tea',60.684,-87.695,0],
  ['lounge',60.61,-86.278,3],['plant',59.685,-86.162,0],
  ['library',62.469,-85.519,3],['console',63.788,-89.459,1],
])
// Single deep opaque room off the north corridor. The only entry is
// between 3.24 and 4.71. Keep both that line and the southeast recess open.
bay(1,43,'资料区',[.78,-154.03,7.02,-148.55],[
  ['library',1.035,-152.809,0],['library',1.035,-150.87,0],
  ['library',6.789,-152.832,2],['library',6.789,-150.892,2],
  ['console',3.02,-148.804,3],['console',5.62,-153.77,1],
])
// Each has a real west entrance and east window. On 3F a second opening
// by the northeast column precludes a cabinet there. 4F is a larger studio.
for(const [f,id,z]of [[2,98,-45.43],[4,36,-45.63]]){
  bay(f,id,'共享学习区',[126.68,z,134.72,-41.54],[
    ['library',128.423,-41.803,3],
    ...(f===2?[
      ['gallerySeat',132.006,-41.857,3],['console',130.334,-45.143,1],
      ['plant',127.45,-44.944,1],
    ]:[
      ['gallerySeat',130.555,z+.335,1],['console',131.87,-41.816,3],
      ['plant',133.97,-42.122,2],
    ]),
    ['windowBox',134.284,-43.30,2],
    ...(f===4?[['windowBox',134.284,-44.33,2]]:[]),
  ])
}
