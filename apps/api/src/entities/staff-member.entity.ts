import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne, JoinColumn } from 'typeorm';

@Entity('staff_members')
export class StaffMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  middleName: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  rank: string;

  @Column({ type: 'uuid', nullable: true })
  currentPositionId: string | null;

  @OneToOne('Position', 'currentPerson', { nullable: true })
  @JoinColumn({ name: 'currentPositionId' })
  currentPosition: any;

  @Column({ type: 'text', default: '' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
