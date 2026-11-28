import React, { useState, useEffect } from 'react';
import { Image, ImageBackground, View } from 'react-native';
import { Asset } from 'expo-asset';
import each from 'lodash/each';

import AppImages from '@sqwiro/appcore/theme/Images';
import AppSounds from '@sqwiro/appcore/theme/Sounds';

import { loadBundledFonts, useFontsReady } from '@expocraft/baseui/theme';

function cacheImages(images) {
  return images.map((image) => {
    if (typeof image === 'string') {
      return Image.prefetch(image);
    } else {
      return Asset.fromModule(image).downloadAsync();
    }
  });
}

function PreloadAssets({ Images, Sounds, children }) {
  const [appIsReady, setAppIsReady] = useState(false);

  // The splash waits for the fonts text really uses: baseui's bundled core (Inter + mono). The old 42 legacy faces
  // were never read by any style (TOK-7); the legacy useFonts already did exactly this.
  useEffect(() => {
    void loadBundledFonts();
  }, []);
  const fontsLoaded = useFontsReady();

  // Load any resources or data that you need prior to rendering the app
  useEffect(() => {
    async function loadResourcesAndDataAsync() {
      try {
        const images: any[] = [];
        each({ ...AppImages, ...Images }, (value, key) => {
          images.push(value);
        });

        each({ ...AppSounds, ...Sounds }, (value, key) => {
          images.push(value);
        });

        const imageAssets = cacheImages([...images]);

        await Promise.all([...imageAssets]);
      } catch (e) {
        // You might want to provide this error information to an error reporting service
        console.log('====================================');
        console.log('Error loading assets', e);
        console.log('====================================');
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }

    void loadResourcesAndDataAsync();
  }, []);

  if (!appIsReady || !fontsLoaded) {
    return (
      <View style={{ flex: 1 }}>
        <ImageBackground
          source={Images.Splash}
          resizeMode="cover"
          style={{
            flex: 1,
            justifyContent: 'center',
          }}
        />
      </View>
    );
  }

  return <>{children}</>;
}

export default PreloadAssets;
