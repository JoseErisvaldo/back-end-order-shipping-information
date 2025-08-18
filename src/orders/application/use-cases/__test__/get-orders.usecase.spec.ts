import { Test, TestingModule } from '@nestjs/testing';
import { GetOrdersUseCase } from '../get-orders.usecase';
import { OrderRepository } from '../../../domain/repositories/order.repository';
import { OrderEntity } from '../../../../modules/receivers/ReceiverDelivery/entities/order-entity';

const mockOrderEntity: OrderEntity = {
  id: 'a8d8e57f-6b3a-4b6e-8b3a-1e7a6b3e7a3d',
  idLegacy: 12345,
  payload: { key: 'some-test-value' },
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockOrderRepository = {
  findById: jest.fn(),
  findAll: jest.fn(),
};

describe('GetOrdersUseCase', () => {
  let useCase: GetOrdersUseCase;
  let repository: OrderRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetOrdersUseCase,
        {
          provide: OrderRepository,
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetOrdersUseCase>(GetOrdersUseCase);
    repository = module.get<OrderRepository>(OrderRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should return an array of orders', async () => {
    const ordersArray = [
      mockOrderEntity,
      { ...mockOrderEntity, id: 'another-id' },
    ];
    (repository.findAll as jest.Mock).mockResolvedValue(ordersArray);

    const result = await useCase.execute();

    expect(result).toEqual(ordersArray);
    expect(result.length).toBe(2);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });

  it('should return an empty array when there are no orders', async () => {
    (repository.findAll as jest.Mock).mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toEqual([]);
    expect(result.length).toBe(0);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
});