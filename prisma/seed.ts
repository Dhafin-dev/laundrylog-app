import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding LaundryLog database...");

  // 1. Create Superadmin (tenantId = null)
  const superadminPassword = await bcrypt.hash("Superadmin123!", 10);
  await prisma.user.upsert({
    where: { email: "superadmin@laundrylog.id" },
    update: { name: "Dhafin (Platform Admin)", role: "superadmin", tenantId: null },
    create: {
      name: "Dhafin (Platform Admin)",
      email: "superadmin@laundrylog.id",
      passwordHash: superadminPassword,
      role: "superadmin",
      tenantId: null,
    },
  });

  // 2. Create Primary Pilot Tenant: LaundryLog Kampus (Surabaya)
  const tenant = await prisma.tenant.upsert({
    where: { slug: "laundrylog-kampus" },
    update: {
      name: "LaundryLog Kampus",
      whatsappNumber: "6281234567899",
      address: "Jl. Gebang Lor No. 45, Sukolilo, Surabaya",
      qrisNmid: "ID102003948",
      isActive: true,
    },
    create: {
      name: "LaundryLog Kampus",
      slug: "laundrylog-kampus",
      whatsappNumber: "6281234567899",
      address: "Jl. Gebang Lor No. 45, Sukolilo, Surabaya",
      qrisNmid: "ID102003948",
      isActive: true,
    },
  });

  // Optional 2nd & 3rd tenants for /platform multi-tenant visibility
  await prisma.tenant.upsert({
    where: { slug: "laundry-bersih-jaya" },
    update: {},
    create: {
      name: "Laundry Bersih Jaya",
      slug: "laundry-bersih-jaya",
      whatsappNumber: "6281333444555",
      address: "Jl. Dharmawangsa No. 18, Gubeng, Surabaya",
      qrisNmid: "ID102009912",
      isActive: true,
    },
  });

  await prisma.tenant.upsert({
    where: { slug: "kilat-kos-express" },
    update: {},
    create: {
      name: "Kilat Kos Express",
      slug: "kilat-kos-express",
      whatsappNumber: "6281555666777",
      address: "Jl. Siwalankerto No. 92, Wonocolo, Surabaya",
      qrisNmid: "ID102007741",
      isActive: false,
    },
  });

  // 3. Create Owner & Staff for LaundryLog Kampus
  const ownerPassword = await bcrypt.hash("Owner123!", 10);
  const staffPassword = await bcrypt.hash("Staff123!", 10);

  await prisma.user.upsert({
    where: { email: "owner@laundrylog.id" },
    update: { name: "Pak Hendra", role: "owner", tenantId: tenant.id },
    create: {
      name: "Pak Hendra",
      email: "owner@laundrylog.id",
      passwordHash: ownerPassword,
      role: "owner",
      tenantId: tenant.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "staf@laundrylog.id" },
    update: { name: "Budi", role: "staff", tenantId: tenant.id },
    create: {
      name: "Budi",
      email: "staf@laundrylog.id",
      passwordHash: staffPassword,
      role: "staff",
      tenantId: tenant.id,
    },
  });

  // 4. Create Realistic Services for LaundryLog Kampus
  const serviceDefs = [
    {
      name: "Kiloan Reguler",
      category: "kiloan",
      unit: "kg",
      price: 7000,
      estimatedHours: 48,
      isRecommended: false,
    },
    {
      name: "Express 6 Jam",
      category: "express",
      unit: "kg",
      price: 10000,
      estimatedHours: 6,
      isRecommended: true,
    },
    {
      name: "Cuci Sepatu",
      category: "sepatu",
      unit: "pcs",
      price: 30000,
      estimatedHours: 72,
      isRecommended: true,
    },
    {
      name: "Setrika Saja",
      category: "setrika",
      unit: "kg",
      price: 5000,
      estimatedHours: 24,
      isRecommended: true,
    },
    {
      name: "Cuci Bed Cover",
      category: "satuan",
      unit: "pcs",
      price: 25000,
      estimatedHours: 72,
      isRecommended: false,
    },
  ];

  const serviceMap: Record<string, { id: string; name: string; price: number; unit: string; estimatedHours: number }> = {};

  for (const def of serviceDefs) {
    let svc = await prisma.service.findFirst({
      where: { tenantId: tenant.id, name: def.name },
    });
    if (!svc) {
      svc = await prisma.service.create({
        data: { tenantId: tenant.id, ...def },
      });
    }
    serviceMap[def.name] = svc;
  }

  // 5. Create Customers
  const customerDefs = [
    { name: "Rina", phone: "6281234567890", addressNote: "Kos Melati No. 12, Kamar B3" },
    { name: "Andi Pratama", phone: "6281987654321", addressNote: "Asrama Mahasiswa Blok C" },
    { name: "Siti Rahma", phone: "6285611223344", addressNote: "Jl. Keputih Tegal No. 7" },
    { name: "Dimas Saputra", phone: "6282199887766", addressNote: "Kos Griya ITS Kamar 104" },
    { name: "Nadia Putri", phone: "6287744556677", addressNote: "Jl. Mulyosari Tengah No. 21" },
  ];

  const customerMap: Record<string, { id: string; name: string; phone: string }> = {};
  for (const c of customerDefs) {
    const cust = await prisma.customer.upsert({
      where: { tenantId_phone: { tenantId: tenant.id, phone: c.phone } },
      update: { name: c.name, addressNote: c.addressNote },
      create: { tenantId: tenant.id, ...c },
    });
    customerMap[c.name] = cust;
  }

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600 * 1000);
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);

  // 6. Seed 9 Realistic Orders across 8 Invoices (including multi-service invoice INV-9012 -> LL-8F4K2A + LL-9B2M1X)
  // Invoice 1: INV-9012 (Rina — Express 6 Jam 2.5kg + Cuci Sepatu 1pcs = Rp55.000, unpaid)
  const inv1 = await prisma.invoice.upsert({
    where: { invoiceCode: "INV-9012" },
    update: {},
    create: {
      tenantId: tenant.id,
      invoiceCode: "INV-9012",
      customerId: customerMap["Rina"].id,
      deliveryFee: 0,
      grandTotal: 55000,
      paymentStatus: "unpaid",
      isPickup: false,
      createdAt: hoursAgo(2),
    },
  });

  const o1 = await prisma.order.upsert({
    where: { orderCode: "LL-8F4K2A" },
    update: {},
    create: {
      tenantId: tenant.id,
      invoiceId: inv1.id,
      customerId: customerMap["Rina"].id,
      orderCode: "LL-8F4K2A",
      serviceId: serviceMap["Express 6 Jam"].id,
      serviceName: "Express 6 Jam",
      unitPrice: 10000,
      unit: "kg",
      quantity: 2.5,
      subtotal: 25000,
      currentStatus: "Diproses",
      etaAt: hoursFromNow(4),
      trackingViews: 2,
      createdAt: hoursAgo(2),
      statusLogs: {
        create: [{ status: "Diproses", note: "Pesanan diterima di kasir", updatedBy: "Budi", createdAt: hoursAgo(2) }],
      },
    },
  });

  await prisma.order.upsert({
    where: { orderCode: "LL-9B2M1X" },
    update: {},
    create: {
      tenantId: tenant.id,
      invoiceId: inv1.id,
      customerId: customerMap["Rina"].id,
      orderCode: "LL-9B2M1X",
      serviceId: serviceMap["Cuci Sepatu"].id,
      serviceName: "Cuci Sepatu",
      unitPrice: 30000,
      unit: "pcs",
      quantity: 1,
      subtotal: 30000,
      currentStatus: "Diproses",
      etaAt: hoursFromNow(70),
      trackingViews: 1,
      createdAt: hoursAgo(2),
      statusLogs: {
        create: [{ status: "Diproses", note: "Pesanan diterima di kasir", updatedBy: "Budi", createdAt: hoursAgo(2) }],
      },
    },
  });

  // Additional realistic orders (mix of Diproses, Selesai + rack notes, repeat customers)
  const additionalOrders = [
    {
      invCode: "INV-9013",
      orderCode: "LL-7C1P9Q",
      customer: "Andi Pratama",
      service: "Kiloan Reguler",
      qty: 4.0,
      status: "Selesai",
      note: "Rak A-2 (1 bungkus)",
      paid: true,
      method: "qris",
      views: 4,
      createdHoursAgo: 36,
      etaHoursOffset: -4,
      completedHoursAgo: 5,
    },
    {
      invCode: "INV-9014",
      orderCode: "LL-3D8K5M",
      customer: "Siti Rahma",
      service: "Setrika Saja",
      qty: 3.0,
      status: "Diproses",
      note: null,
      paid: true,
      method: "cash",
      views: 1,
      createdHoursAgo: 5,
      etaHoursOffset: 19,
      completedHoursAgo: null,
    },
    {
      invCode: "INV-9015",
      orderCode: "LL-5N2R7V",
      customer: "Dimas Saputra",
      service: "Cuci Bed Cover",
      qty: 1.0,
      status: "Diproses",
      note: null,
      paid: false,
      method: null,
      views: 0,
      createdHoursAgo: 10,
      etaHoursOffset: 62,
      completedHoursAgo: null,
    },
    {
      invCode: "INV-9016",
      orderCode: "LL-6P4W2Z",
      customer: "Nadia Putri",
      service: "Express 6 Jam",
      qty: 2.0,
      status: "Selesai",
      note: "Rak B-1 (1 bungkus)",
      paid: true,
      method: "qris",
      views: 3,
      createdHoursAgo: 8,
      etaHoursOffset: -2,
      completedHoursAgo: 2,
    },
    {
      invCode: "INV-9017",
      orderCode: "LL-2H9T4J",
      customer: "Rina",
      service: "Kiloan Reguler",
      qty: 3.5,
      status: "Selesai",
      note: "Rak A-1 (2 bungkus)",
      paid: true,
      method: "transfer",
      views: 2,
      createdHoursAgo: 120,
      etaHoursOffset: -72,
      completedHoursAgo: 74,
    },
    {
      invCode: "INV-9018",
      orderCode: "LL-4K7M8B",
      customer: "Andi Pratama",
      service: "Cuci Sepatu",
      qty: 1.0,
      status: "Selesai",
      note: "Rak Sepatu-3",
      paid: false,
      method: null,
      views: 2,
      createdHoursAgo: 80,
      etaHoursOffset: -8,
      completedHoursAgo: 10,
    },
    {
      invCode: "INV-9019",
      orderCode: "LL-1X6Q3C",
      customer: "Siti Rahma",
      service: "Kiloan Reguler",
      qty: 5.0,
      status: "Diproses",
      note: null,
      paid: false,
      method: null,
      views: 1,
      createdHoursAgo: 4,
      etaHoursOffset: 44,
      completedHoursAgo: null,
    },
  ];

  for (const item of additionalOrders) {
    const svc = serviceMap[item.service];
    const cust = customerMap[item.customer];
    const subtotal = Math.round(svc.price * item.qty);

    const inv = await prisma.invoice.upsert({
      where: { invoiceCode: item.invCode },
      update: {},
      create: {
        tenantId: tenant.id,
        invoiceCode: item.invCode,
        customerId: cust.id,
        deliveryFee: 0,
        grandTotal: subtotal,
        paymentStatus: item.paid ? "paid" : "unpaid",
        paymentMethod: item.method,
        paidAt: item.paid ? hoursAgo(item.createdHoursAgo - 1) : null,
        createdAt: hoursAgo(item.createdHoursAgo),
      },
    });

    const existingOrder = await prisma.order.findUnique({ where: { orderCode: item.orderCode } });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          tenantId: tenant.id,
          invoiceId: inv.id,
          customerId: cust.id,
          orderCode: item.orderCode,
          serviceId: svc.id,
          serviceName: svc.name,
          unitPrice: svc.price,
          unit: svc.unit,
          quantity: item.qty,
          subtotal,
          currentStatus: item.status,
          completionNote: item.note,
          etaAt: hoursFromNow(item.etaHoursOffset),
          trackingViews: item.views,
          createdAt: hoursAgo(item.createdHoursAgo),
          completedAt: item.completedHoursAgo ? hoursAgo(item.completedHoursAgo) : null,
          statusLogs: {
            create: [
              {
                status: "Diproses",
                note: "Pesanan diterima di kasir",
                updatedBy: "Budi",
                createdAt: hoursAgo(item.createdHoursAgo),
              },
              ...(item.status === "Selesai"
                ? [
                    {
                      status: "Selesai",
                      note: item.note ?? "Cucian selesai",
                      updatedBy: "Budi",
                      createdAt: hoursAgo(item.completedHoursAgo ?? 1),
                    },
                  ]
                : []),
            ],
          },
        },
      });
    }
  }

  // 7. Seed 2 Pending Pickup Requests
  const existingPickups = await prisma.pickupRequest.count({ where: { tenantId: tenant.id } });
  if (existingPickups === 0) {
    await prisma.pickupRequest.createMany({
      data: [
        {
          tenantId: tenant.id,
          customerName: "Fajar Nugroho",
          phone: "6281290908080",
          address: "Jl. Gebang Kidul No. 14, Kamar 2A",
          serviceId: serviceMap["Express 6 Jam"].id,
          scheduledSlot: "Sore 15-17",
          status: "pending",
        },
        {
          tenantId: tenant.id,
          customerName: "Aulia Zahra",
          phone: "6285712349876",
          address: "Kos Putri Harmoni, Jl. Keputih No. 22",
          serviceId: serviceMap["Cuci Sepatu"].id,
          scheduledSlot: "Pagi 09-11",
          status: "pending",
        },
      ],
    });
  }

  console.log(`Seed complete! Primary tenant: ${tenant.slug}, sample order: ${o1.orderCode}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
