import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, ManyToMany, JoinTable, JoinColumn, OneToMany } from 'typeorm';
import { AssetCondition } from '@sat/shared';
import { Category } from './category.entity';
import { Tag } from './tag.entity';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  serialNumber: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  inventoryNumber: string;

  @Column({ type: 'uuid', nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 1 })
  quantity: number;

  @Column({ type: 'varchar', length: 50, default: 'шт' })
  unitOfMeasure: string;

  @Column({ type: 'enum', enum: AssetCondition, default: AssetCondition.SERVICEABLE })
  condition: AssetCondition;

  @Column({ type: 'text', default: '' })
  notes: string;

  @ManyToMany(() => Tag)
  @JoinTable({
    name: 'asset_tags',
    joinColumn: { name: 'assetId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @OneToMany('AssetAssignment', 'asset')
  assignments: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
