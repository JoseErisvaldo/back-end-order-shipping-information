import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { ProcessShippingInformationUseCase } from '../process-shipping-information.use-case';
import { OrderEntity } from '../../entities/order-entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Logger, BadRequestException } from '@nestjs/common';

type ShippingPayload = Partial<OrderEntity> & {
  id_service: number;
  [key: string]: unknown;
};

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
    const raw: { id_service: number; payload: string } = {
      id_service: 1,
      payload: '{"idLegacy":100,"edi":"EDI1"}',
    };
    const parsedPayload = JSON.parse(raw.payload) as ShippingPayload;

    const mockOrder = {
      id_service: raw.id_service,
      idLegacy: parsedPayload.idLegacy,
      edi: parsedPayload.edi,
      payload: parsedPayload,
    } as unknown as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    const result = await useCase.execute(raw);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.findOne).toHaveBeenCalledWith({ where: { idLegacy: 100 } });
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.create).toHaveBeenCalledWith({ idLegacy: 100 });
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.save).toHaveBeenCalledWith(mockOrder);
    expect(loggerSpy).toHaveBeenCalledWith('ServiceOrder idLegacy=100 criado');
    expect(result.idLegacy).toBe(100);
  });

  it('should update an existing service order', async () => {
    const raw = { id_service: 2, payload: '{"idLegacy":200,"edi":"EDI2"}' };
    const existingOrder = { idLegacy: 200, edi: 'OldEDI' } as OrderEntity;

    repo.findOne.mockResolvedValueOnce(existingOrder);
    repo.save.mockResolvedValueOnce(existingOrder);

    const result = await useCase.execute(raw);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.findOne).toHaveBeenCalledWith({ where: { idLegacy: 200 } });
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.create).not.toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id_service: 2,
        idLegacy: 200,
        edi: 'EDI2',
      }),
    );
    expect(loggerSpy).toHaveBeenCalledWith(
      'ServiceOrder idLegacy=200 atualizada',
    );
    expect(result.idLegacy).toBe(200);
  });

  it('should parse payload if it is a string', async () => {
    const raw = { id_service: 3, payload: '{"idLegacy":300}' };
    const mockOrder = { idLegacy: 300 } as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    const result = await useCase.execute(raw);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({ idLegacy: 300 }),
    );
    expect(result.idLegacy).toBe(300);
  });

  it('should handle payload as object', async () => {
    // AJUSTE: O 'raw' é o objeto de entrada, não precisa ser convertido para OrderEntity.
    // Ele deve apenas seguir o formato que o método 'execute' espera.
    const raw = {
      id_service: 5,
      payload: {
        id_service: 5, // <-- Adicione a propriedade aqui
        idLegacy: 500,
      },
    };
    // O mock da entidade que será retornada pelo repositório
    const mockOrder = { idLegacy: 500 } as OrderEntity;

    repo.findOne.mockResolvedValueOnce(null);
    repo.create.mockReturnValue(mockOrder);
    repo.save.mockResolvedValueOnce(mockOrder);

    // Agora 'raw' tem o tipo correto esperado pelo método execute
    const result = await useCase.execute(raw);

    expect(result.idLegacy).toBe(500);
  });

  it('should throw BadRequestException if idLegacy is missing', async () => {
    const raw = { id_service: 4, payload: '{}' };
    await expect(useCase.execute(raw)).rejects.toThrow(
      new BadRequestException('O campo idLegacy é obrigatório no payload.'),
    );
  });

  it('should throw BadRequestException for malformed JSON string', async () => {
    const raw = { id_service: 9, payload: '{"idLegacy":900,' };
    await expect(useCase.execute(raw)).rejects.toThrow(
      new BadRequestException('Payload de JSON inválido.'),
    );
  });
});
