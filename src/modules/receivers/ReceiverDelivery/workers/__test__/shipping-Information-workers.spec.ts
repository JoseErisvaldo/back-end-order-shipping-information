import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { ProcessShippingInformationUseCase } from '../../useCases/process-shipping-information.use-case';
import { ServiceWorker } from '../shipping-Information-workers';

describe('ServiceWorker', () => {
  let worker: ServiceWorker;
  let useCase: jest.Mocked<ProcessShippingInformationUseCase>;
  let loggerSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServiceWorker,
        {
          provide: ProcessShippingInformationUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    worker = module.get<ServiceWorker>(ServiceWorker);
    useCase = module.get(ProcessShippingInformationUseCase);

    // Spy on Logger.debug
    loggerSpy = jest
      .spyOn(Logger.prototype, 'debug')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call useCase.execute with the given payload', async () => {
    const payload = { id_service: 123, payload: { key: 'value' } };

    await worker.process(payload);

    expect(useCase.execute).toHaveBeenCalledTimes(1);
    expect(useCase.execute).toHaveBeenCalledWith(payload);
  });

  it('should log debug message when processing payload', async () => {
    const payload = { id_service: 456 };

    await worker.process(payload);

    expect(loggerSpy).toHaveBeenCalledWith('Payload recebido no Worker');
  });

  it('should handle different payloads without throwing', async () => {
    const payloads = [
      null,
      undefined,
      { id_service: 1 },
      { id_service: 2, extra: 'data' },
    ];

    for (const payload of payloads) {
      await expect(worker.process(payload)).resolves.not.toThrow();
    }
  });
});
