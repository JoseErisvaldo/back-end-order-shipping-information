import { Test, TestingModule } from '@nestjs/testing';
import { ShippingInformationController } from '../shipping-information.controller';
import { ServiceWorker } from '../../workers/shipping-Information-workers';

const mockServiceWorker = {
  process: jest.fn(),
};

describe('ShippingInformationController', () => {
  let controller: ShippingInformationController;
  let worker: ServiceWorker;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShippingInformationController],
      providers: [
        {
          provide: ServiceWorker,
          useValue: mockServiceWorker,
        },
      ],
    }).compile();

    controller = module.get<ShippingInformationController>(
      ShippingInformationController,
    );
    worker = module.get<ServiceWorker>(ServiceWorker);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('simulate', () => {
    it('should call the worker process method with the correct payload and return a success message', async () => {
      const mockPayload = {
        id_service: 30,
        payload:
          '{"edi":null,"idLegacy":2237106,"service":{"id":30},"shipper_branch":{"document":{"type":2,"number":"24230747000285"},"name":"MAGAZINE LUIZA"}}',
      };
      (worker.process as jest.Mock).mockResolvedValue(undefined);

      const result = await controller.processShipmentOrder(mockPayload);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(worker.process).toHaveBeenCalledTimes(1);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(worker.process).toHaveBeenCalledWith(mockPayload);

      expect(result).toEqual({ message: 'Payload processado com sucesso!' });
    });
  });
});
