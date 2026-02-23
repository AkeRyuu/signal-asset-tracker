import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne, JoinColumn } from 'typeorm';

@Entity('positions')
export class Position {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 300 })
  title: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  unit: string;

  @Column({ type: 'uuid', nullable: true })
  currentPersonId: string | null;

  @OneToOne('StaffMember', 'currentPosition', { nullable: true })
  @JoinColumn({ name: 'currentPersonId' })
  currentPerson: any;

  @Column({ type: 'varchar', length: 100, default: '' })
  staffListRef: string;

  @CreateDateColumn()
  createdAt: Date;
}
