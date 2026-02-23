import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AssignType } from '@sat/shared';
import { Asset } from './asset.entity';
import { User } from './user.entity';

@Entity('asset_assignments')
export class AssetAssignment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  assetId: string;

  @ManyToOne(() => Asset, (asset) => asset.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assetId' })
  asset: Asset;

  @Column({ type: 'enum', enum: AssignType })
  assignType: AssignType;

  @Column({ type: 'uuid' })
  assignedToId: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  unassignedAt: Date | null;

  @Column({ type: 'uuid' })
  assignedByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assignedByUserId' })
  assignedByUser: User;

  @Column({ type: 'text', default: '' })
  notes: string;
}
