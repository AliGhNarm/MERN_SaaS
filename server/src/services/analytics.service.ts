import { prisma } from '../config/prisma';

export async function getAdminAnalytics() {
  const [bookings, items, packages, clientsCount] = await Promise.all([
    prisma.booking.findMany({
      where: { status: { not: 'CANCELLED' } },
      include: {
        items: {
          include: {
            inventoryItem: { include: { category: true } },
            package: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    }),
    prisma.inventoryItem.findMany({
      where: { isActive: true },
      include: { category: true },
    }),
    prisma.eventPackage.findMany({
      where: { isActive: true },
    }),
    prisma.user.count({ where: { role: 'CLIENT' } }),
  ]);

  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount - b.depositAmount), 0);
  const depositHoldings = bookings
    .filter((b) => b.status !== 'COMPLETED' && b.status !== 'CANCELLED')
    .reduce((sum, b) => sum + b.depositAmount, 0);
  const activeEventsCount = bookings.filter(
    (b) => !['COMPLETED', 'CANCELLED'].includes(b.status)
  ).length;
  const averageOrderValue = bookings.length > 0 ? totalRevenue / bookings.length : 0;

  // Monthly revenue trend (group by YYYY-MM)
  const monthlyMap = new Map<string, { month: string; revenue: number; bookings: number; deposits: number }>();
  for (const b of bookings) {
    const d = new Date(b.startDate);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const existing = monthlyMap.get(key) || { month: key, revenue: 0, bookings: 0, deposits: 0 };
    existing.revenue += Math.round((b.totalAmount - b.depositAmount) * 100) / 100;
    existing.deposits += Math.round(b.depositAmount * 100) / 100;
    existing.bookings += 1;
    monthlyMap.set(key, existing);
  }
  const monthlyRevenue = Array.from(monthlyMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  // Top-performing packages
  const packageStatsMap = new Map<
    string,
    { id: string; nameEn: string; nameFr: string; bookings: number; revenue: number }
  >();
  for (const pkg of packages) {
    packageStatsMap.set(pkg.id, {
      id: pkg.id,
      nameEn: pkg.nameEn,
      nameFr: pkg.nameFr,
      bookings: 0,
      revenue: 0,
    });
  }
  for (const b of bookings) {
    const seenPkgInBooking = new Set<string>();
    for (const line of b.items) {
      if (line.packageId && packageStatsMap.has(line.packageId)) {
        const entry = packageStatsMap.get(line.packageId)!;
        entry.revenue += line.unitPrice * line.quantity;
        if (!seenPkgInBooking.has(line.packageId)) {
          entry.bookings += 1;
          seenPkgInBooking.add(line.packageId);
        }
      }
    }
  }
  const topPackages = Array.from(packageStatsMap.values())
    .map((p) => ({ ...p, revenue: Math.round(p.revenue * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue);

  // Inventory utilization by category
  const catStatsMap = new Map<
    string,
    {
      categoryId: string;
      nameEn: string;
      nameFr: string;
      totalUnits: number;
      activeBookedUnits: number;
      utilizationRate: number;
    }
  >();

  for (const item of items) {
    const cat = item.category;
    const entry = catStatsMap.get(cat.id) || {
      categoryId: cat.id,
      nameEn: cat.nameEn,
      nameFr: cat.nameFr,
      totalUnits: 0,
      activeBookedUnits: 0,
      utilizationRate: 0,
    };
    entry.totalUnits += Math.max(0, item.totalQuantity - item.maintenanceQuantity);
    catStatsMap.set(cat.id, entry);
  }

  for (const b of bookings) {
    if (b.status === 'COMPLETED' || b.status === 'CANCELLED') continue;
    for (const line of b.items) {
      const catId = line.inventoryItem.categoryId;
      const entry = catStatsMap.get(catId);
      if (entry) {
        entry.activeBookedUnits += line.quantity;
      }
    }
  }

  const categoryUtilization = Array.from(catStatsMap.values()).map((c) => ({
    ...c,
    utilizationRate:
      c.totalUnits > 0 ? Math.min(100, Math.round((c.activeBookedUnits / c.totalUnits) * 100)) : 0,
  }));

  const overallUtilization =
    categoryUtilization.length > 0
      ? Math.round(
          categoryUtilization.reduce((sum, c) => sum + c.utilizationRate, 0) /
            categoryUtilization.length
        )
      : 0;

  // Peak event types
  const eventTypeMap = new Map<string, { eventType: string; count: number; revenue: number }>();
  for (const b of bookings) {
    const existing = eventTypeMap.get(b.eventType) || {
      eventType: b.eventType,
      count: 0,
      revenue: 0,
    };
    existing.count += 1;
    existing.revenue += Math.round((b.totalAmount - b.depositAmount) * 100) / 100;
    eventTypeMap.set(b.eventType, existing);
  }
  const eventCategories = Array.from(eventTypeMap.values()).sort((a, b) => b.count - a.count);

  // Status breakdown
  const statusMap = new Map<string, number>();
  for (const b of bookings) {
    statusMap.set(b.status, (statusMap.get(b.status) || 0) + 1);
  }
  const statusBreakdown = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  return {
    kpis: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      depositHoldings: Math.round(depositHoldings * 100) / 100,
      activeEventsCount,
      totalBookingsCount: bookings.length,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      overallUtilization,
      clientsCount,
    },
    monthlyRevenue,
    topPackages,
    categoryUtilization,
    eventCategories,
    statusBreakdown,
  };
}
