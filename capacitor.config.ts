// Coronado Cowboys - Capacitor iOS & Android Store Wrapper Configuration
// Bundles the offline Vite dist/ build into native Xcode and Android Studio projects.

const config = {
  appId: 'com.coronadocowboys.game',
  appName: 'Coronado Cowboys',
  webDir: 'dist',
  backgroundColor: '#041630',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor'
  },
  ios: {
    contentInset: 'never',
    preferredContentMode: 'mobile',
    scrollEnabled: false,
    limitsNavigationsToAppBoundDomains: true
  },
  android: {
    backgroundColor: '#041630',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#041630'
    },
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 900,
      backgroundColor: '#041630',
      showSpinner: false
    },
    ScreenOrientation: {
      defaultOrientation: 'landscape'
    }
  }
};

export default config;
