import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('service_orders')
export class createShippingInformationDto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  id_service: number;

  @Column({ type: 'bigint', nullable: true })
  id_legacy: number;

  @Column({ type: 'text', nullable: true })
  edi: string;

  @Column({ type: 'text', nullable: true })
  operational: string;

  @Column({ type: 'text', nullable: true })
  rules: string;

  @Column({ type: 'text', nullable: true })
  previous_cargo_documents: string;

  @Column({ type: 'text', nullable: true })
  delivery_info: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  @CreateDateColumn()
  created_at: Date;
}
