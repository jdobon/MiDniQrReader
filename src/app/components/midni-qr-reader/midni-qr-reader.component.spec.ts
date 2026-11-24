import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MidniQrReaderComponent } from './midni-qr-reader.component';
import { QRDataParserService } from '../../services/qr-data-parser.service';
import { QRReaderService } from '../../services/qr-reader.service';

describe('MidniQrReaderComponent', () => {
  let fixture: ComponentFixture<MidniQrReaderComponent>;
  let component: MidniQrReaderComponent;
  let getUserMedia: ReturnType<typeof vi.fn<(constraints: MediaStreamConstraints) => Promise<MediaStream>>>;
  let mediaDevicesDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    const readerService = { read: vi.fn<QRReaderService['read']>() };
    const parserService = { parse: vi.fn<QRDataParserService['parse']>() };

    await TestBed.configureTestingModule({
      imports: [MidniQrReaderComponent],
      providers: [
        { provide: QRReaderService, useValue: readerService },
        { provide: QRDataParserService, useValue: parserService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MidniQrReaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    getUserMedia = vi.fn<(constraints: MediaStreamConstraints) => Promise<MediaStream>>();
    mediaDevicesDescriptor = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia }
    });
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  });

  afterEach(() => {
    if (mediaDevicesDescriptor) {
      Object.defineProperty(navigator, 'mediaDevices', mediaDevicesDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
  });

  it('shows an error when camera access is denied', async () => {
    getUserMedia.mockRejectedValue(new Error('Permission denied'));

    await component.startCamera();

    expect(component.error).toBe('No se pudo acceder a la cámara');
    expect(component.scanning).toBe(false);
  });

  it('starts scanning with the environment-facing camera', async () => {
    const track = { stop: vi.fn() } as Pick<MediaStreamTrack, 'stop'>;
    const stream = { getTracks: vi.fn().mockReturnValue([track]) } as unknown as MediaStream;
    getUserMedia.mockResolvedValue(stream);

    await component.startCamera();

    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'environment' } });
    expect(component.scanning).toBe(true);
    expect(fixture.nativeElement.querySelector('video').srcObject).toBe(stream);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it('stops every camera track when the component is destroyed', async () => {
    const track = { stop: vi.fn() } as Pick<MediaStreamTrack, 'stop'>;
    const stream = { getTracks: vi.fn().mockReturnValue([track]) } as unknown as MediaStream;
    getUserMedia.mockResolvedValue(stream);

    await component.startCamera();
    fixture.destroy();

    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(component.scanning).toBe(false);
  });
});
