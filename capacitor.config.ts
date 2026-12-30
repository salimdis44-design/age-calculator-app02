/**
 * Capacitor configuration for building Android (.apk / .aab) and iOS packages.
 * After pushing to GitHub, run the setup commands in ANDROID_ADMOB_GUIDE.md.
 */
const config = {
  appId: 'com.boyoshkhata.agecalculator',
  appName: 'Age Calculator',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: '#0A3154',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#0D3E6A',
    },
  },
};

export default config;
