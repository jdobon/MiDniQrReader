import { inject, Injectable, InjectionToken } from "@angular/core";
import { prepareZXingModule, readBarcodes, ReadResult } from "zxing-wasm";

type ZXingReaderAdapter = Pick<
  typeof import('zxing-wasm'),
  'prepareZXingModule' | 'readBarcodes'
>;

export const ZXING_READER = new InjectionToken<ZXingReaderAdapter>('ZXING_READER', {
  providedIn: 'root',
  factory: () => ({ prepareZXingModule, readBarcodes })
});

@Injectable({
  providedIn: 'root',
})
export class QRReaderService {
  private initialized = false;
  private readonly zxing = inject(ZXING_READER);

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;

    this.zxing.prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) => {
          if (path.endsWith(".wasm")) {
            return '/wasm/zxing_full.wasm';
          }
          return prefix + path;
        },
      },
    });

    this.initialized = true;
  }

  async read(imageData: ImageData): Promise<ReadResult[]> {
    return await this.zxing.readBarcodes(imageData, {
      formats: ['QRCode']
    });
  }
}
