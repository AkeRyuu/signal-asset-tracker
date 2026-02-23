import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
  User,
  StaffMember,
  Position,
  Category,
  Tag,
  Asset,
  AssetAssignment,
} from '../entities';
import { Role, AssignType, AssetCondition } from '@sat/shared';

export async function runSeed(dataSource: DataSource): Promise<void> {
  const userRepo = dataSource.getRepository(User);
  const staffRepo = dataSource.getRepository(StaffMember);
  const positionRepo = dataSource.getRepository(Position);
  const categoryRepo = dataSource.getRepository(Category);
  const tagRepo = dataSource.getRepository(Tag);
  const assetRepo = dataSource.getRepository(Asset);
  const assignmentRepo = dataSource.getRepository(AssetAssignment);

  // ── Idempotency check ──────────────────────────────────────────────
  const existingAdmin = await userRepo.findOne({ where: { login: 'admin' } });
  if (existingAdmin) {
    console.log('Seed data already exists (admin user found). Skipping.');
    return;
  }

  console.log('Seeding database...');

  // ── 1. Users ───────────────────────────────────────────────────────
  const saltRounds = 10;
  const users = await userRepo.save([
    {
      login: 'admin',
      passwordHash: await bcrypt.hash('admin123', saltRounds),
      role: Role.ADMIN,
      displayName: 'Адміністратор',
      isActive: true,
    },
    {
      login: 'operator1',
      passwordHash: await bcrypt.hash('operator123', saltRounds),
      role: Role.OPERATOR,
      displayName: 'Оператор Петренко',
      isActive: true,
    },
    {
      login: 'operator2',
      passwordHash: await bcrypt.hash('operator123', saltRounds),
      role: Role.OPERATOR,
      displayName: 'Оператор Сидоренко',
      isActive: true,
    },
    {
      login: 'client1',
      passwordHash: await bcrypt.hash('client123', saltRounds),
      role: Role.CLIENT,
      displayName: 'Клієнт Іваненко',
      isActive: true,
    },
  ]);
  console.log(`  Created ${users.length} users`);

  const adminUser = users[0];

  // ── 2. Staff members ──────────────────────────────────────────────
  const staffData = [
    { lastName: 'Шевченко', firstName: 'Олександр', middleName: 'Іванович', rank: 'капітан' },
    { lastName: 'Коваленко', firstName: 'Андрій', middleName: 'Петрович', rank: 'старший лейтенант' },
    { lastName: 'Бондаренко', firstName: 'Сергій', middleName: 'Олексійович', rank: 'лейтенант' },
    { lastName: 'Ткаченко', firstName: 'Віталій', middleName: 'Михайлович', rank: 'старший сержант' },
    { lastName: 'Кравченко', firstName: 'Дмитро', middleName: 'Вікторович', rank: 'сержант' },
    { lastName: 'Олійник', firstName: 'Максим', middleName: 'Анатолійович', rank: 'молодший сержант' },
    { lastName: 'Мельник', firstName: 'Тарас', middleName: 'Григорійович', rank: 'старший солдат' },
    { lastName: 'Поліщук', firstName: 'Ігор', middleName: 'Богданович', rank: 'солдат' },
    { lastName: 'Савченко', firstName: 'Юрій', middleName: 'Степанович', rank: 'прапорщик' },
    { lastName: 'Литвиненко', firstName: 'Богдан', middleName: 'Романович', rank: 'старший прапорщик' },
  ];

  const staffMembers = await staffRepo.save(
    staffData.map((s) => staffRepo.create(s)),
  );
  console.log(`  Created ${staffMembers.length} staff members`);

  // ── 3. Positions ──────────────────────────────────────────────────
  const positionData = [
    { title: 'Начальник вузла зв\'язку', unit: '1-й вузол зв\'язку', staffListRef: 'ШР-001' },
    { title: 'Заступник начальника вузла зв\'язку', unit: '1-й вузол зв\'язку', staffListRef: 'ШР-002' },
    { title: 'Начальник радіостанції Р-142Н', unit: 'Радіозв\'язок', staffListRef: 'ШР-003' },
    { title: 'Старший радіотелеграфіст', unit: 'Радіозв\'язок', staffListRef: 'ШР-004' },
    { title: 'Радіотелеграфіст', unit: 'Радіозв\'язок', staffListRef: 'ШР-005' },
    { title: 'Начальник телефонної станції', unit: 'Проводовий зв\'язок', staffListRef: 'ШР-006' },
    { title: 'Телефоніст', unit: 'Проводовий зв\'язок', staffListRef: 'ШР-007' },
    { title: 'Механік зв\'язку', unit: 'Технічне забезпечення', staffListRef: 'ШР-008' },
    { title: 'Старший електромеханік', unit: 'Технічне забезпечення', staffListRef: 'ШР-009' },
    { title: 'Начальник апаратної П-260', unit: 'Автоматизований зв\'язок', staffListRef: 'ШР-010' },
  ];

  const positions = await positionRepo.save(
    positionData.map((p) => positionRepo.create(p)),
  );
  console.log(`  Created ${positions.length} positions`);

  // ── 4. Link staff to positions ────────────────────────────────────
  for (let i = 0; i < staffMembers.length && i < positions.length; i++) {
    staffMembers[i].currentPositionId = positions[i].id;
    positions[i].currentPersonId = staffMembers[i].id;
  }
  await staffRepo.save(staffMembers);
  await positionRepo.save(positions);
  console.log('  Linked staff to positions');

  // ── 5. Categories with subcategories ──────────────────────────────
  const parentCategories = await categoryRepo.save([
    { name: 'Засоби зв\'язку', description: 'Радіостанції, телефони, комутатори', sortOrder: 1 },
    { name: 'Комп\'ютерна техніка', description: 'Комп\'ютери, ноутбуки, планшети, периферія', sortOrder: 2 },
    { name: 'Кабельна продукція', description: 'Кабелі, проводи, конектори', sortOrder: 3 },
    { name: 'Інструменти', description: 'Ручний та електричний інструмент', sortOrder: 4 },
    { name: 'Витратні матеріали', description: 'Батарейки, акумулятори, ЗІП', sortOrder: 5 },
  ]);

  const subcategories = await categoryRepo.save([
    // Засоби зв'язку
    { name: 'Радіостанції КХ', parentId: parentCategories[0].id, description: 'Короткохвильові радіостанції', sortOrder: 1 },
    { name: 'Радіостанції УКХ', parentId: parentCategories[0].id, description: 'Ультракороткохвильові радіостанції', sortOrder: 2 },
    { name: 'Телефонні апарати', parentId: parentCategories[0].id, description: 'Польові та стаціонарні телефони', sortOrder: 3 },
    // Комп'ютерна техніка
    { name: 'Ноутбуки', parentId: parentCategories[1].id, description: '', sortOrder: 1 },
    { name: 'Планшети', parentId: parentCategories[1].id, description: '', sortOrder: 2 },
    { name: 'Периферія', parentId: parentCategories[1].id, description: 'Миші, клавіатури, монітори', sortOrder: 3 },
    // Кабельна продукція
    { name: 'Кабелі польові', parentId: parentCategories[2].id, description: 'П-274М, П-268', sortOrder: 1 },
    { name: 'Кабелі мережеві', parentId: parentCategories[2].id, description: 'Ethernet, оптоволокно', sortOrder: 2 },
    // Інструменти
    { name: 'Ручний інструмент', parentId: parentCategories[3].id, description: '', sortOrder: 1 },
    { name: 'Вимірювальні прилади', parentId: parentCategories[3].id, description: 'Мультиметри, тестери', sortOrder: 2 },
    // Витратні матеріали
    { name: 'Акумулятори', parentId: parentCategories[4].id, description: '', sortOrder: 1 },
    { name: 'ЗІП', parentId: parentCategories[4].id, description: 'Запасні частини та приладдя', sortOrder: 2 },
  ]);

  const allCategories = [...parentCategories, ...subcategories];
  console.log(`  Created ${allCategories.length} categories (${parentCategories.length} parent + ${subcategories.length} sub)`);

  // ── 6. Tags ───────────────────────────────────────────────────────
  const tags = await tagRepo.save([
    { name: 'терміново' },
    { name: 'списання' },
    { name: 'ремонт' },
    { name: 'новий' },
    { name: 'гарантія' },
    { name: 'бойовий' },
    { name: 'навчальний' },
    { name: 'резерв' },
    { name: 'перевірено' },
    { name: 'на складі' },
  ]);
  console.log(`  Created ${tags.length} tags`);

  // ── 7. Assets (30 items) ──────────────────────────────────────────
  const assetData: Array<{
    name: string;
    serialNumber: string;
    inventoryNumber: string;
    categoryId: string;
    quantity: number;
    unitOfMeasure: string;
    condition: AssetCondition;
    notes: string;
    tagIndices: number[];
  }> = [
    // Засоби зв'язку — Радіостанції КХ (subcategories[0])
    { name: 'Радіостанція Р-1150', serialNumber: 'SN-R1150-001', inventoryNumber: 'INV-001', categoryId: subcategories[0].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Основна радіостанція КХ', tagIndices: [5, 8] },
    { name: 'Радіостанція Р-1150', serialNumber: 'SN-R1150-002', inventoryNumber: 'INV-002', categoryId: subcategories[0].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.LIMITED, notes: 'Потребує заміни антени', tagIndices: [2] },
    { name: 'Радіостанція Р-130', serialNumber: 'SN-R130-001', inventoryNumber: 'INV-003', categoryId: subcategories[0].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [7] },

    // Засоби зв'язку — Радіостанції УКХ (subcategories[1])
    { name: 'Радіостанція Р-159', serialNumber: 'SN-R159-001', inventoryNumber: 'INV-004', categoryId: subcategories[1].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [3, 5] },
    { name: 'Радіостанція Motorola DP4800', serialNumber: 'SN-DP4800-001', inventoryNumber: 'INV-005', categoryId: subcategories[1].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Волонтерська допомога', tagIndices: [3, 4] },
    { name: 'Радіостанція Motorola DP4800', serialNumber: 'SN-DP4800-002', inventoryNumber: 'INV-006', categoryId: subcategories[1].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.UNSERVICEABLE, notes: 'Пошкоджено корпус', tagIndices: [1, 2] },

    // Засоби зв'язку — Телефонні апарати (subcategories[2])
    { name: 'Телефонний апарат ТА-57', serialNumber: 'SN-TA57-001', inventoryNumber: 'INV-007', categoryId: subcategories[2].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [5] },
    { name: 'Телефонний апарат ТА-57', serialNumber: 'SN-TA57-002', inventoryNumber: 'INV-008', categoryId: subcategories[2].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [7] },
    { name: 'Комутатор П-193М', serialNumber: 'SN-P193-001', inventoryNumber: 'INV-009', categoryId: subcategories[2].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.LIMITED, notes: 'Працює 8 з 10 ліній', tagIndices: [2] },

    // Комп'ютерна техніка — Ноутбуки (subcategories[3])
    { name: 'Ноутбук Lenovo ThinkPad T14', serialNumber: 'SN-LEN-001', inventoryNumber: 'INV-010', categoryId: subcategories[3].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Штабний', tagIndices: [3, 8] },
    { name: 'Ноутбук HP ProBook 450', serialNumber: 'SN-HP-001', inventoryNumber: 'INV-011', categoryId: subcategories[3].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [4] },
    { name: 'Ноутбук Dell Latitude 5530', serialNumber: 'SN-DELL-001', inventoryNumber: 'INV-012', categoryId: subcategories[3].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.LIMITED, notes: 'Заміна батареї', tagIndices: [2] },

    // Комп'ютерна техніка — Планшети (subcategories[4])
    { name: 'Планшет Samsung Galaxy Tab Active3', serialNumber: 'SN-SGT-001', inventoryNumber: 'INV-013', categoryId: subcategories[4].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Для роботи з картами', tagIndices: [5, 3] },
    { name: 'Планшет Samsung Galaxy Tab Active3', serialNumber: 'SN-SGT-002', inventoryNumber: 'INV-014', categoryId: subcategories[4].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [7] },

    // Комп'ютерна техніка — Периферія (subcategories[5])
    { name: 'Принтер HP LaserJet Pro M404', serialNumber: 'SN-HPLJ-001', inventoryNumber: 'INV-015', categoryId: subcategories[5].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [8] },
    { name: 'ДБЖ APC 1500VA', serialNumber: 'SN-APC-001', inventoryNumber: 'INV-016', categoryId: subcategories[5].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [3] },

    // Кабельна продукція — Кабелі польові (subcategories[6])
    { name: 'Кабель П-274М', serialNumber: '', inventoryNumber: 'INV-017', categoryId: subcategories[6].id, quantity: 500, unitOfMeasure: 'м', condition: AssetCondition.SERVICEABLE, notes: 'На котушках ТК-2', tagIndices: [9] },
    { name: 'Кабель П-268', serialNumber: '', inventoryNumber: 'INV-018', categoryId: subcategories[6].id, quantity: 200, unitOfMeasure: 'м', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [9] },
    { name: 'Котушка ТК-2 з кабелем', serialNumber: 'SN-TK2-001', inventoryNumber: 'INV-019', categoryId: subcategories[6].id, quantity: 5, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [5] },

    // Кабельна продукція — Кабелі мережеві (subcategories[7])
    { name: 'Кабель UTP Cat.5e', serialNumber: '', inventoryNumber: 'INV-020', categoryId: subcategories[7].id, quantity: 300, unitOfMeasure: 'м', condition: AssetCondition.SERVICEABLE, notes: 'Бухта', tagIndices: [9] },
    { name: 'Патч-корд RJ-45 (набір)', serialNumber: '', inventoryNumber: 'INV-021', categoryId: subcategories[7].id, quantity: 20, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '1м, 3м, 5м', tagIndices: [9] },

    // Інструменти — Ручний інструмент (subcategories[8])
    { name: 'Набір інструментів зв\'язківця', serialNumber: 'SN-TOOL-001', inventoryNumber: 'INV-022', categoryId: subcategories[8].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [8] },
    { name: 'Кримпер RJ-45', serialNumber: 'SN-CRIMP-001', inventoryNumber: 'INV-023', categoryId: subcategories[8].id, quantity: 2, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [] },

    // Інструменти — Вимірювальні прилади (subcategories[9])
    { name: 'Мультиметр DT-830B', serialNumber: 'SN-MM-001', inventoryNumber: 'INV-024', categoryId: subcategories[9].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [8] },
    { name: 'Тестер кабельний', serialNumber: 'SN-CT-001', inventoryNumber: 'INV-025', categoryId: subcategories[9].id, quantity: 1, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [3] },

    // Витратні матеріали — Акумулятори (subcategories[10])
    { name: 'Акумулятор 10НКГЦ-1Д для Р-159', serialNumber: '', inventoryNumber: 'INV-026', categoryId: subcategories[10].id, quantity: 10, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [9] },
    { name: 'Акумулятор PMNN4544A для DP4800', serialNumber: '', inventoryNumber: 'INV-027', categoryId: subcategories[10].id, quantity: 6, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Li-Ion 2450 mAh', tagIndices: [9, 3] },

    // Витратні матеріали — ЗІП (subcategories[11])
    { name: 'Антена штирьова для Р-159', serialNumber: '', inventoryNumber: 'INV-028', categoryId: subcategories[11].id, quantity: 3, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [7] },
    { name: 'Гарнітура для DP4800', serialNumber: '', inventoryNumber: 'INV-029', categoryId: subcategories[11].id, quantity: 4, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: '', tagIndices: [3] },
    { name: 'Картридж HP CF259A', serialNumber: '', inventoryNumber: 'INV-030', categoryId: subcategories[11].id, quantity: 2, unitOfMeasure: 'шт', condition: AssetCondition.SERVICEABLE, notes: 'Для принтера HP LaserJet Pro', tagIndices: [9] },
  ];

  const savedAssets: Asset[] = [];
  for (const ad of assetData) {
    const { tagIndices, ...rest } = ad;
    const asset = assetRepo.create(rest);
    asset.tags = tagIndices.map((i) => tags[i]);
    const saved = await assetRepo.save(asset);
    savedAssets.push(saved);
  }
  console.log(`  Created ${savedAssets.length} assets`);

  // ── 8. Asset assignments ──────────────────────────────────────────
  // Assign first 10 assets to staff members (by person), rest to positions
  const assignments: Partial<AssetAssignment>[] = [];

  // Assign assets 0..9 to staff members (person assignment)
  for (let i = 0; i < 10; i++) {
    assignments.push({
      assetId: savedAssets[i].id,
      assignType: AssignType.PERSON,
      assignedToId: staffMembers[i].id,
      assignedAt: new Date(),
      unassignedAt: null,
      assignedByUserId: adminUser.id,
      notes: '',
    });
  }

  // Assign assets 10..19 to positions (position assignment)
  for (let i = 10; i < 20 && i < savedAssets.length; i++) {
    assignments.push({
      assetId: savedAssets[i].id,
      assignType: AssignType.POSITION,
      assignedToId: positions[i - 10].id,
      assignedAt: new Date(),
      unassignedAt: null,
      assignedByUserId: adminUser.id,
      notes: '',
    });
  }

  // Assets 20..29 stay unassigned (warehouse/stock)

  const savedAssignments = await assignmentRepo.save(
    assignments.map((a) => assignmentRepo.create(a)),
  );
  console.log(`  Created ${savedAssignments.length} asset assignments`);

  console.log('Seed completed successfully.');
}
