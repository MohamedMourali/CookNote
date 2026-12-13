export type Palette = {
  background: string;
  surface: string;
  surfaceMuted: string;
  primary: string;
  primaryPressed: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  danger: string;
  shadow: string;
};

export const lightPalette: Palette = {
  background: '#FFF9F1',
  surface: '#FFFFFF',
  surfaceMuted: '#F6EDE2',
  primary: '#E87932',
  primaryPressed: '#C95F22',
  text: '#292524',
  textSecondary: '#78716C',
  border: '#E9DED2',
  success: '#47815C',
  danger: '#B5473C',
  shadow: '#5B3420',
};

export const darkPalette: Palette = {
  background: '#171412',
  surface: '#24201D',
  surfaceMuted: '#332C27',
  primary: '#F28A45',
  primaryPressed: '#D96D30',
  text: '#FFF7EF',
  textSecondary: '#C1B5AA',
  border: '#453B34',
  success: '#8FC49D',
  danger: '#FF8B7E',
  shadow: '#000000',
};
