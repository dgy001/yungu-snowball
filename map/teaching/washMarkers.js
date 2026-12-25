// Measured door returns. The urinal row identifies the north side.
// Signs are artwork for the game, not original objects in the model.
// Local +X is the visible normal. No ceiling signs over public corridors.
export const markers=[1,2,3].flatMap(f=>[
  [f,75.03,-161.435,1,0],
  [f,75.444,f===1?-153.551:-153.557,1.378,1],
])
