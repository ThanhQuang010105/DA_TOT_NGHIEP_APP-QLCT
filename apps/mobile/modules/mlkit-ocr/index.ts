import { requireOptionalNativeModule } from 'expo';

export interface MlKitOcrResult {
  text: string;
  lines: string[];
}

export interface MlKitOcrNativeModule {
  recognizeTextAsync(imageUri: string): Promise<MlKitOcrResult>;
}

/** Trả `null` khi chạy trên Web/Expo Go chưa đóng gói native module; có mặt trên Development Build / APK Android. */
export const MlKitOcrModule = requireOptionalNativeModule<MlKitOcrNativeModule>('MlKitOcr');
