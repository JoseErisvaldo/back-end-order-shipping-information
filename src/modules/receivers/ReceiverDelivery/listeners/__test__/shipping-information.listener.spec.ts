import { Test, TestingModule } from '@nestjs/testing';
import { ShippingInformationListener } from '../shipping-information.listener';
import { ShippingInformationConfig } from '../../../../config/shipping-information.config';
import { ServiceWorker } from '../../workers/shipping-Information-workers';

describe('ShippingInformationListener', () => {
  let listener: ShippingInformationListener;
  let worker: jest.Mocked<ServiceWorker>;
  let config: jest.Mocked<ShippingInformationConfig>;

  const simplePayload = {
    id_service: 30,
    payload:
      '{"edi":null,"idLegacy":2237106,"service":{"id":30},"shipper_branch":{"document":{"type":2,"number":"24230747000285"},"name":"MAGAZINE LUIZA"}}',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShippingInformationListener,
        {
          provide: ServiceWorker,
          useValue: {
            process: jest.fn(),
          },
        },
        {
          provide: ShippingInformationConfig,
          useValue: {
            getListenerConfig: jest.fn().mockReturnValue({
              maxRetries: 3,
              retryIntervalInMs: 10,
            }),
          },
        },
      ],
    }).compile();

    listener = module.get<ShippingInformationListener>(
      ShippingInformationListener,
    );
    worker = module.get(ServiceWorker);
    config = module.get(ShippingInformationConfig);
  });

  it('should successfully process any payload', async () => {
    worker.process.mockResolvedValueOnce(undefined);

    await listener.handleMessage(simplePayload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledTimes(1);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledWith(simplePayload);
  });

  it('should retry if the worker fails and then succeed', async () => {
    worker.process
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockResolvedValueOnce(undefined);

    await listener.handleMessage(simplePayload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledTimes(2);
  });

  it('should send to Dead Letter Queue if all attempts fail', async () => {
    worker.process.mockRejectedValue(new Error('always fail'));

    await listener.handleMessage(simplePayload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledTimes(3);
  });

  it('should accept any payload, even with different fields', async () => {
    const differentPayload = { id_service: 999, payload: { foo: 'bar' } };
    worker.process.mockResolvedValueOnce(undefined);

    await listener.handleMessage(differentPayload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledWith(differentPayload);
  });

  it('should not break if payload is null or undefined', async () => {
    await listener.handleMessage(null as any);
    await listener.handleMessage(undefined as any);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).not.toHaveBeenCalled();
  });

  it('should respect the configured maxRetries', async () => {
    worker.process.mockRejectedValue(new Error('fail'));

    await listener.handleMessage(simplePayload);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(worker.process).toHaveBeenCalledTimes(
      config.getListenerConfig().maxRetries,
    );
  });
});
