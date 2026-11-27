// GOBBLE RUN — tuning and palette.
// Every number that shapes the run lives here: speed, jump, spawn gaps,
// scoring, and the sky that changes as the turkey runs from morning to night.

export const VIEW = { width: 1280, height: 720, groundY: 600 };

export const GOAL_METRES = 1000; // reach the forest and you escape
export const PX_PER_METRE = 50;

export const PLAYER = {
  x: 220,
  width: 62,
  height: 76,
  slideHeight: 44,
  slideWidth: 80,
  jumpVelocity: -880,
  gravity: 2600,
  invincibleMs: 1200,
};

export const LIVES_START = 3;

// Speed grows with level; distance is measured in metres.
export const BASE_SPEED = 420; // px per second at level 1
export const SPEED_PER_LEVEL = 22;

export const COMBO_STEP = 5; // every 5 pickups without a hit raises the multiplier
export const COMBO_MAX = 3;

// One level every 250 m. Each level brings a new sky and faster play.
export const LEVELS = [
  {
    name: 'Morning',
    skyTop: '#7ec8f7',
    skyMid: '#cfeefb',
    skyLow: '#ffe9b0',
    sun: '#ffd94d',
    hillFar: '#8fc97e',
    hillNear: '#5da24e',
    ground: '#7a5230',
    grass: '#69a84f',
  },
  {
    name: 'Midday',
    skyTop: '#4aa8e8',
    skyMid: '#a8dcf5',
    skyLow: '#fff3c4',
    sun: '#ffdf3d',
    hillFar: '#79bd6b',
    hillNear: '#4c9242',
    ground: '#7a5230',
    grass: '#5da24e',
  },
  {
    name: 'Golden Hour',
    skyTop: '#e8915a',
    skyMid: '#f7c873',
    skyLow: '#ffe6a3',
    sun: '#ff9d2e',
    hillFar: '#a08a54',
    hillNear: '#6f7a3f',
    ground: '#6e4a2c',
    grass: '#7d8f3e',
  },
  {
    name: 'Dusk',
    skyTop: '#5a4a8a',
    skyMid: '#c96f4a',
    skyLow: '#f2a65e',
    sun: '#ff7b3d',
    hillFar: '#6b5a7a',
    hillNear: '#4c4458',
    ground: '#5d3f28',
    grass: '#4f6b35',
  },
  {
    name: 'Night',
    skyTop: '#141a3a',
    skyMid: '#2c3a6e',
    skyLow: '#4a4a7a',
    sun: '#f4ead8',
    hillFar: '#2e3a55',
    hillNear: '#232c42',
    ground: '#4a3524',
    grass: '#2f4a2a',
  },
];

export const PICKUPS = {
  corn: { value: 10, weight: 10 },
  pie: { value: 25, weight: 4 },
  feather: { value: 50, weight: 2 },
  heart: { value: 0, weight: 1 }, // +1 life, only offered below full hearts
};

export const HAZARDS = {
  fence: { width: 46, height: 70, weight: 5 },
  hay: { width: 64, height: 62, weight: 4 },
  pumpkin: { width: 54, height: 44, weight: 4 },
  oven: { width: 110, height: 92, weight: 3 },
  knife: { width: 72, height: 24, weight: 5 }, // flies at head height: slide under it
};
