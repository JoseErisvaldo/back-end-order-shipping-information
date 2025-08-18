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
  id_service: number;

  @Column({ unique: true, nullable: true })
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

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
