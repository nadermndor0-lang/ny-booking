import { PrismaClient, UserRole, DayOfWeek } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding the database with DGI (Tax Office) data...');

  // Clean up existing data
  await prisma.appointment.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.service.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('20102001', 10);

  // 1. Create Admin (Unified global access)
  const admin = await prisma.user.create({
    data: {
      email: 'nadermndor0@gmail.com',
      password: hashedPassword,
      firstName: 'المدير',
      lastName: 'الفرعي للاستقبال',
      phone: '021000000',
      role: UserRole.ADMIN,
    },
  });
  console.log('Admin created:', admin.email);

  // 2. Create Services (Tax-related services)
  const servicesData = [
    { name: 'إيداع تصريح جبائي', description: 'إيداع التصريحات الجبائية السنوية أو الشهرية (G50 وغيرها)', duration: 15, price: 0.0, colorCode: '#10b981' },
    { name: 'استخراج شهادة عدم الخضوع للضريبة', description: 'طلب واستخراج شهادة ضريبية رسمية', duration: 15, price: 0.0, colorCode: '#3b82f6' },
    { name: 'تسوية وضعية جبائية', description: 'مقابلة المفتش لحل وتسوية قضايا متعلقة بالملف الجبائي', duration: 30, price: 0.0, colorCode: '#f59e0b' },
    { name: 'شكوى أو طعن', description: 'تقديم شكوى أو طعن رسمي ضد مقررات جبائية', duration: 20, price: 0.0, colorCode: '#ef4444' },
    { name: 'استفسار وتوجيه عام', description: 'طلب معلومات أو توجيهات حول نظام الضرائب', duration: 10, price: 0.0, colorCode: '#6366f1' },
  ];

  const services = await Promise.all(
    servicesData.map(service => prisma.service.create({ data: service }))
  );
  console.log(`Created ${services.length} services.`);

  // 3. Create Employees (Tax Officers)
  const employeeData = [
    { firstName: 'بوعلام', lastName: 'حجاج', email: 'b.hadjadj@dgi.dz', position: 'مدير', bio: 'مدير المركز الضريبي.' },
    { firstName: 'سعيد', lastName: 'بلعيد', email: 's.belaid@dgi.dz', position: 'نائب مدير', bio: 'مساعد المدير في شؤون الإدارة.' },
    { firstName: 'مصطفى', lastName: 'حجاج', email: 'm.hadjadj@dgi.dz', position: 'مفتش', bio: 'مفتش للضرائب لمتابعة الملفات.' },
    { firstName: 'ندير', lastName: 'حجاج', email: 'n.hadjadj@dgi.dz', position: 'عامل في القابضة', bio: 'متابعة الدفع والتحصيل المالي في القابضة.' },
    { firstName: 'زهرة', lastName: 'حمني', email: 'z.hameni@dgi.dz', position: 'عاملة في إدارة القابضة في الأسفل', bio: 'استقبال وتوجيه والإدارة السفلية.' },
    { firstName: 'أحمد', lastName: 'عطية', email: 'a.attia@dgi.dz', position: 'عامل في إدارة القابضة في الأسفل', bio: 'الاستقبال وإدارة ملفات الخزينة.' },
  ];

  for (const emp of employeeData) {
    const user = await prisma.user.create({
      data: {
        email: emp.email,
        password: hashedPassword,
        firstName: emp.firstName,
        lastName: emp.lastName,
        role: UserRole.EMPLOYEE,
      },
    });

    const employee = await prisma.employee.create({
      data: {
        userId: user.id,
        position: emp.position,
        bio: emp.bio,
        services: {
          // Everyone does all services for demo purposes
          connect: services.map(s => ({ id: s.id })),
        },
      },
    });

    // Create Schedules (Sun-Thu, 08:30 - 16:30 for Algerian public sector)
    const days: DayOfWeek[] = [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
    ];

    await Promise.all(
      days.map(day =>
        prisma.schedule.create({
          data: {
            employeeId: employee.id,
            dayOfWeek: day,
            startTime: '08:30',
            endTime: '16:30',
            isWorking: true,
          },
        })
      )
    );
    
    // Weekend Schedule (Fri - Sat off)
    await Promise.all([DayOfWeek.FRIDAY, DayOfWeek.SATURDAY].map(day => 
       prisma.schedule.create({
          data: {
            employeeId: employee.id,
            dayOfWeek: day,
            startTime: '00:00',
            endTime: '00:00',
            isWorking: false,
          },
        })
    ));

    console.log(`Tax Officer created: ${emp.firstName} ${emp.lastName}`);
  }

  console.log('Database seeding completed with DGI data!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
