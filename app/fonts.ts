import localFont from 'next/font/local';

export const jakartaSans = localFont({
  src: './fonts/PlusJakartaSans.ttf',
  weight: '200 800',
  variable: '--font-sans',
});

export const jetbrainsMono = localFont({
  src: './fonts/JetBrainsMono.ttf',
  weight: '100 800',
  variable: '--font-mono',
});
