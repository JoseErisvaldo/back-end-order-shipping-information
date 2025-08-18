import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { ProcessShippingInformationUseCase } from '../process-shipping-information.use-case';
import { OrderEntity } from '../../entities/order-entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';

describe('ProcessShippingInformationUseCase', () => {
  let useCase: ProcessShippingInformationUseCase;
  let repo: jest.Mocked<Repository<OrderEntity>>;
  let loggerSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessShippingInformationUseCase,
        {
          provide: getRepositoryToken(OrderEntity),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get(ProcessShippingInformationUseCase);
    repo = module.get(getRepositoryToken(OrderEntity));
    loggerSpy = jest
      .spyOn(Logger.prototype, 'debug')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a new service order if it does not exist', async () => {
    const raw = { id_service: 1, payload: '{"idLegacy":100,"edi":"EDI1"}' };
    const parsedPayload = JSON.parse(raw.payload);

    const mockOrder = {
      id_service: raw.id_service,
      id_legacy: parsedPayload.idLegacy,
      edi: parsedPayload.edi,
      operational: null,
      rules: null,
      previous_cargo_documents: null,
      delivery_info: null,
      payload: parsedPayload,
    } as unknown as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    const result = await useCase.execute(raw as any);

    expect(repo.findOne).toHaveBeenCalledWith({ where: { id_legacy: 100 } });
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id_service: raw.id_service,
        id_legacy: parsedPayload.idLegacy,
      }),
    );
    expect(repo.save).toHaveBeenCalledWith(mockOrder);
    expect(loggerSpy).toHaveBeenCalledWith('ServiceOrder idLegacy=100 criado');
    expect(result.id_legacy).toBe(100);
  });

  it('should update an existing service order', async () => {
    const raw = { id_service: 2, payload: '{"idLegacy":200,"edi":"EDI2"}' };
    const existingOrder = {
      id_service: 1,
      id_legacy: 200,
      edi: 'OldEDI',
      operational: 'OldOp',
      rules: 'OldRule',
      previous_cargo_documents: null,
      delivery_info: null,
      payload: {},
    } as unknown as OrderEntity;

    repo.findOne.mockResolvedValueOnce(existingOrder);
    repo.save.mockResolvedValueOnce(existingOrder);

    const result = await useCase.execute(raw as any);

    expect(repo.findOne).toHaveBeenCalledWith({ where: { id_legacy: 200 } });
    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id_service: 2,
        id_legacy: 200,
      }),
    );
    expect(loggerSpy).toHaveBeenCalledWith(
      'ServiceOrder idLegacy=200 atualizada',
    );
    expect(result.id_legacy).toBe(200);
  });

  it('should parse payload if it is a string', async () => {
    const raw = { id_service: 3, payload: '{"idLegacy":300}' };
    const mockOrder = {
      id_service: 3,
      id_legacy: 300,
      payload: { idLegacy: 300 },
    } as unknown as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    const result = await useCase.execute(raw as any);

    expect(result.id_legacy).toBe(300);
  });

  it('should throw an error if idLegacy is missing', async () => {
    const raw = { id_service: 4, payload: '{}' };
    await expect(useCase.execute(raw as any)).rejects.toThrow(
      'idLegacy é obrigatório',
    );
  });

  it('should handle payload as object', async () => {
    const raw = { id_service: 5, payload: { idLegacy: 500 } };
    const mockOrder = {
      id_service: 5,
      id_legacy: 500,
      payload: { idLegacy: 500 },
    } as unknown as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    const result = await useCase.execute(raw as any);

    expect(result.id_legacy).toBe(500);
  });
});
