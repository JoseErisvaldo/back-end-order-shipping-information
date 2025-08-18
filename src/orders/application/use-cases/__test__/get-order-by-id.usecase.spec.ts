import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { GetOrderByIdUseCase } from '../get-order-by-id.usecase';
import { OrderRepository } from '../../../domain/repositories/order.repository';
import { OrderEntity } from '../../../../modules/receivers/ReceiverDelivery/entities/order-entity';

const mockOrderEntity: OrderEntity = {
  id: 'a8d8e57f-6b3a-4b6e-8b3a-1e7a6b3e7a3d',
  idLegacy: 12345,
  payload: JSON.parse('{"key":"some-test-value"}'),  
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockOrderRepository = {
  findById: jest.fn(),
  findAll: jest.fn(),
};

describe('GetOrderByIdUseCase', () => {
  let useCase: GetOrderByIdUseCase;
  let repository: OrderRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetOrderByIdUseCase,
        {
          provide: OrderRepository,
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetOrderByIdUseCase>(GetOrderByIdUseCase);
    repository = module.get<OrderRepository>(OrderRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should return an order when a valid ID is provided', async () => {
    (repository.findById as jest.Mock).mockResolvedValue(mockOrderEntity);
    const idLegacyAsString = String(mockOrderEntity.idLegacy); // "12345"

    const result = await useCase.execute(idLegacyAsString);

    expect(result).toEqual(mockOrderEntity);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.findById).toHaveBeenCalledWith(mockOrderEntity.idLegacy);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.findById).toHaveBeenCalledTimes(1);
  });

  it('should throw a NotFoundException when order does not exist', async () => {
    (repository.findById as jest.Mock).mockResolvedValue(null);
    const nonExistentId = '99999';

    await expect(useCase.execute(nonExistentId)).rejects.toThrow(
      new NotFoundException(`Order with ID 99999 not found`),
    );
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repository.findById).toHaveBeenCalledWith(99999);
  });

  it('should throw a BadRequestException for an invalid ID format', async () => {
    const invalidId = 'not-a-number';

    await expect(useCase.execute(invalidId)).rejects.toThrow(
      new BadRequestException('Order ID must be a number.'),
    );
  });
});