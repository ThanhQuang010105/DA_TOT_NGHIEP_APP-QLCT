/**
 * Chụp / chọn ảnh hóa đơn bằng `expo-image-picker` và tự động xoay EXIF + resize ≤ 1600px bằng `expo-image-manipulator`.
 * Chỉ dùng trong `src/infra/` và nối qua `src/config/platform.ts` (không import trong test Node).
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { t, type ViKey } from '@/core/i18n/vi';
import type { Result } from '@/core/types';

const MAX_EDGE_PX = 1600;
const JPEG_QUALITY = 0.82;

export interface PreparedReceiptImagePayload {
  uri: string;
  base64: string;
  mimeType: 'image/jpeg';
  width: number;
  height: number;
}

const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

/** Nén và resize ảnh (tự áp xoay EXIF) về cạnh dài tối đa 1600px để gửi Gemini nhanh và tiết kiệm dung lượng. */
async function prepareAsset(asset: ImagePicker.ImagePickerAsset): Promise<Result<PreparedReceiptImagePayload>> {
  try {
    const ctx = ImageManipulator.manipulate(asset.uri);
    const w = asset.width ?? 0;
    const h = asset.height ?? 0;
    if (w > MAX_EDGE_PX || h > MAX_EDGE_PX) {
      ctx.resize(w >= h ? { width: MAX_EDGE_PX } : { height: MAX_EDGE_PX });
    }
    const rendered = await ctx.renderAsync();
    const saved = await rendered.saveAsync({
      format: SaveFormat.JPEG,
      compress: JPEG_QUALITY,
      base64: true,
    });
    if (!saved.base64) return fail('CAPTURE_IMAGE_EMPTY');
    return {
      ok: true,
      value: {
        uri: saved.uri,
        base64: saved.base64,
        mimeType: 'image/jpeg',
        width: saved.width,
        height: saved.height,
      },
    };
  } catch {
    return fail('CAPTURE_IMAGE_EMPTY');
  }
}

export function createReceiptImagePicker() {
  return {
    async captureFromCamera(): Promise<Result<PreparedReceiptImagePayload | null>> {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return fail('CAPTURE_PERMISSION_CAMERA');
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
        exif: false,
      });
      if (res.canceled || !res.assets?.[0]) return { ok: true, value: null };
      return prepareAsset(res.assets[0]);
    },

    async pickFromLibrary(): Promise<Result<PreparedReceiptImagePayload | null>> {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return fail('CAPTURE_PERMISSION_LIBRARY');
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
        exif: false,
      });
      if (res.canceled || !res.assets?.[0]) return { ok: true, value: null };
      return prepareAsset(res.assets[0]);
    },
  };
}
