// Diagram of the validated 100-stop benchmark solution. Coordinates in SVG space.
// No vehicle waited at a stop. Each whole time unit of delay at departure
// thus reaches every stop, then the depot. These are the largest whole delays
// each delivery and the return trip can absorb, in visit order.
export const trips = [
  {
    load: 160,
    distance: 64.81,
    margin: [63, 39, 33, 27, 25, 29, 28, 29, 29, 31, 27, 31, 0],
    returnMargin: 1,
    points: '40,40 33,55 33,58 35,58 35,60 32,60 30,58 30,60 28,60 25,60 26,58 25,55 28,55 30,55 40,40',
  },
  {
    load: 170,
    distance: 50.8,
    margin: [63, 39, 27, 27, 22, 26, 22, 38, 21, 34, 24],
    returnMargin: 195,
    points: '40,40 30,40 25,40 25,38 23,38 20,40 20,35 23,35 25,35 28,35 28,38 30,38 40,40',
  },
  {
    load: 200,
    distance: 59.4,
    margin: [64, 25, 22, 26, 28, 26, 38, 29, 20, 23, 25],
    returnMargin: 186,
    points: '40,40 47,50 48,50 50,50 50,55 53,55 53,60 50,60 48,60 45,60 47,55 45,55 40,40',
  },
  {
    load: 190,
    distance: 95.94,
    margin: [53, 29, 20, 24, 35, 20, 29, 38, 37],
    returnMargin: 330,
    points: '40,40 58,15 60,10 62,10 65,8 67,5 65,5 60,5 55,5 55,10 40,40',
  },
  {
    load: 200,
    distance: 101.88,
    margin: [52, 31, 35, 29, 24, 30, 32, 43],
    returnMargin: 414,
    points: '40,40 40,75 42,75 42,80 44,85 40,85 38,85 35,85 38,75 40,40',
  },
  {
    load: 190,
    distance: 95.88,
    margin: [61, 23, 36, 32, 21, 25, 25, 33],
    returnMargin: 420,
    points: '40,40 22,15 18,15 15,15 15,10 20,10 20,5 22,5 25,5 40,40',
  },
  {
    load: 180,
    distance: 59.62,
    margin: [51, 39, 26, 33, 25, 27, 34, 39, 26, 21, 26, 34],
    returnMargin: 96,
    points: '40,40 42,25 42,24 40,24 38,22 35,24 35,21 38,20 40,21 42,22 45,20 45,22 45,25 40,40',
  },
  {
    load: 200,
    distance: 97.23,
    margin: [68, 34, 17, 29, 24, 20, 27, 24, 31],
    returnMargin: 328,
    points: '40,40 10,50 8,50 10,55 5,55 2,50 0,50 0,45 5,45 8,45 40,40',
  },
  {
    load: 170,
    distance: 76.07,
    margin: [63, 28, 31, 35, 24, 31, 27, 30, 31, 25],
    returnMargin: 259,
    points: '40,40 60,35 65,35 66,35 72,35 75,35 70,32 68,30 65,30 63,32 60,30 40,40',
  },
  {
    load: 150,
    distance: 127.3,
    margin: [76, 29, 27, 32, 33, 35, 33, 30, 24],
    returnMargin: 298,
    points: '40,40 85,55 88,55 90,55 95,55 95,60 92,60 88,60 87,60 85,65 40,40',
  },
]
