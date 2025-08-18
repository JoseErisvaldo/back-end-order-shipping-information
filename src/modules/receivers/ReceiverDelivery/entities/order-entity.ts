import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('service_orders')
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  id_service?: number;

  @Column({ unique: true, nullable: true })
  idLegacy: number;

  @Column({ type: 'text', nullable: true })
  edi?: string;

  @Column({ type: 'text', nullable: true })
  operational?: string;

  @Column({ type: 'text', nullable: true })
  rules?: string;

  @Column({ type: 'text', nullable: true })
  previousCargoDocuments?: string;

  @Column({ type: 'text', nullable: true })
  deliveryInfo?: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
