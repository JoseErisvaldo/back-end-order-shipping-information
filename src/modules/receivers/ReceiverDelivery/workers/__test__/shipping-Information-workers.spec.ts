import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { ProcessShippingInformationUseCase } from '../../useCases/process-shipping-information.use-case';
import { ServiceWorker } from '../shipping-Information-workers';
import { OrderEntity } from '../../entities/order-entity';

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

    loggerSpy = jest
      .spyOn(Logger.prototype, 'debug')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call useCase.execute with the given payload', async () => {
    const payload = { idLegacy: 123, payload: { key: 'value' } };
    useCase.execute.mockResolvedValueOnce({
      idLegacy: 123,
    } as unknown as OrderEntity);

    await worker.process(payload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(useCase.execute).toHaveBeenCalledWith(payload);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(useCase.execute).toHaveBeenCalledTimes(1);
  });

  it('should log debug message when processing payload', async () => {
    const payload = { idLegacy: 456 };

    await worker.process(payload);

    expect(loggerSpy).toHaveBeenCalledWith('Payload recebido no Worker');
  });

  it('should handle different payloads without throwing', async () => {
    const payloads = [
      null,
      undefined,
      { idLegacy: 1 },
      { idLegacy: 2, extra: 'data' },
    ];

    for (const payload of payloads) {
      await expect(worker.process(payload)).resolves.not.toThrow();
    }
  });
});
