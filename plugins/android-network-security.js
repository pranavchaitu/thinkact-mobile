const { withAndroidManifest } = require('@expo/config-plugins');

const withNetworkSecurity = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Add tools namespace to the manifest element
    if (!androidManifest.manifest.$['xmlns:tools']) {
      androidManifest.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }
    
    // Add network security config and fix manifest merger conflict
    const application = androidManifest.manifest.application[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
      application.$['android:networkSecurityConfig'] = '@xml/network_security_config';
      
      // Fix the appComponentFactory conflict by explicitly setting the AndroidX version
      application.$['android:appComponentFactory'] = 'androidx.core.app.CoreComponentFactory';
      application.$['tools:replace'] = 'android:appComponentFactory';
    }
    
    return config;
  });
};

module.exports = withNetworkSecurity;