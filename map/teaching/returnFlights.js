// Walking lines in the same X,Z,Y convention as src/stairways.js.
// Only trace existing runs. Keep the shared landing and the first and
// last points on each storey separate for the horizontal route search.
export const eastFirst=[
  [132.38,-31.35,0],[131.14,-31.35,0],[128.69,-31.35,1.45],
  [127.27,-31.35,1.45],[127.27,-29.32,1.45],[128.4,-29.32,1.45],
  [132.5,-29.32,3.867],[133.52,-29.32,3.867],[133.52,-31.35,3.867],
  [132.79,-31.35,3.867],[129.28,-31.35,5.8],[127,-31.25,5.8],
]
// The two east staircases turn in opposite directions. The extra 1F
// landing is below the height of a standard return on the upper storeys.
const courtFirst=[
  [132.18,-67.72,0],[131.05,-67.72,0],[129.11,-67.72,1.269],
  [127.58,-67.72,1.269],[127.58,-69.73,1.269],[128.77,-69.73,1.269],
  [132.38,-69.73,3.625],[133.48,-69.73,3.625],[133.48,-67.72,3.625],
  [132.78,-67.72,3.625],[129.14,-67.72,5.8],[127.59,-67.72,5.8],
]
function court(h,mid,top,end) {
  return [[127.59,-69.73,h],[end,-69.73,h],[132.62,-69.73,mid],
    [133.48,-69.73,mid],[133.48,-67.72,mid],[132.82,-67.72,mid],
    [end,-67.72,top],[127.59,-67.72,top]]
}
// From the third floor up, continue around the end of the central
// balustrade. Turning at the second-floor position crosses that rail.
function south(h,mid,top,turn) {
  return [[70.82,-33.63,h],[70.82,-34.55,h],[70.82,-38.69,mid],
    [70.82,turn,mid],[68.67,turn,mid],[68.67,-38.68,mid],
    [68.67,-34.6,top],[68.67,-33.63,top]]
}
function west(h,mid,top) {
  return [[12.03,-122.11,h],[10.95,-122.11,h],[6.82,-122.11,mid],
    [5.8,-122.11,mid],[5.8,-120.02,mid],[6.55,-120.02,mid],
    [11.23,-120.02,top],[12.03,-120.02,top]]
}
export const courtStairs={id:'court',pts:[
  ...courtFirst,...court(5.8,7.95,10.1,128.9),
  ...court(10.1,12.25,14.4,128.31),...court(14.4,16.55,18.7,128.31),
  ...court(18.7,21.148,23.75,128.07),
]}
export const southStairs={id:'south',pts:[
  ...south(5.8,7.95,10.1,-39.08),...south(10.1,12.33,14.4,-39.92),
  ...south(14.4,16.63,18.7,-39.92),...south(18.7,21.087,23.155,-39.92),
  // Finish the turn before the last four risers. Centre the path
  // between the real rails, which narrow the 2.01 m slab at this end.
  [68.67,-33.16,23.155],[69.56,-33.16,23.155],[70.63,-33.16,23.75],[71.64,-33.16,23.75],
]}
// Stair .037 starts on 3F. .051 tops out above the fifth floor, then
// three risers of .060 lead out into the 5F corridor. No route through
// the 2F room at these coordinates.
export const westStairs={id:'west',pts:[
  ...west(10.1,12.324,14.4),...west(14.4,16.697,19.15),
  [12.03,-121.6,19.15],[15.33,-121.6,19.15],[15.33,-120.65,19.15],
  [15.33,-119.66,18.7],[15.33,-118.39,18.7],
]}
