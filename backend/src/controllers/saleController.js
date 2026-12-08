import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import { getShopId } from "../middleware/auth.js";
import { validationResult } from "express-validator";
import mongoose from "mongoose";

// @desc    Create a new sale
// @route   POST /api/sales
// @access  Private (Admin + Staff)
export const createSale = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const shopId = getShopId(req.user);
  const { items, paymentType, customerId, customerName, customerPhone } =
    req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "At least one item is required" });
  }

  if (!["cash", "credit"].includes(paymentType)) {
    return res
      .status(400)
      .json({ message: "Payment type must be cash or credit" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let customer = null;
    let finalCustomerName = null;

    if (paymentType === "credit") {
      if (customerId) {
        customer = await Customer.findOne({ _id: customerId, shopId }).session(
          session,
        );
        if (!customer) {
          throw new Error("Customer not found");
        }
        finalCustomerName = customer.name;
      } else if (customerName) {
        customer = await Customer.create(
          [
            {
              shopId,
              name: customerName,
              phone: customerPhone || "",
              totalCredit: 0,
            },
          ],
          { session },
        );
        customer = customer[0];
        finalCustomerName = customer.name;
      } else {
        throw new Error("Customer is required for credit sales");
      }
    }

    const saleItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findOne({
        _id: item.productId,
        shopId,
        isActive: true,
      }).session(session);

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (product.stockQuantity < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`,
        );
      }

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      saleItems.push({
        product: product._id,
        productName: product.name,
        quantity: item.quantity,
        unit: product.unit,
        unitPrice: product.price,
        subtotal,
      });

      product.stockQuantity -= item.quantity;
      await product.save({ session });
    }

    const sale = await Sale.create(
      [
        {
          shopId,
          soldBy: req.user._id,
          customer: customer ? customer._id : null,
          customerName: finalCustomerName,
          items: saleItems,
          totalAmount,
          paymentType,
        },
      ],
      { session },
    );

    if (paymentType === "credit" && customer) {
      customer.totalCredit += totalAmount;
      await customer.save({ session });
    }

    await session.commitTransaction();

    // Populate soldBy for response
    const populatedSale = await Sale.findById(sale[0]._id)
      .populate("soldBy", "name")
      .populate("customer", "name phone");

    res.status(201).json(populatedSale);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

// Convert a YYYY-MM-DD date into midnight in Nigeria time (UTC+1)
const getLagosDayStart = (dateString) => {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  // Reject invalid calendar dates such as February 30
  const calendarDate = new Date(Date.UTC(year, month - 1, day));

  if (
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day
  ) {
    return null;
  }

  return new Date(`${dateString}T00:00:00.000+01:00`);
};

const getLagosTodayString = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

//  Get sales for the shop
// @route   GET /api/sales
// @access  Private

export const getSales = async (req, res) => {
  const shopId = getShopId(req.user);

  const {
    limit = 20,
    page = 1,
    startDate,
    endDate,
    paymentType,
    soldBy,
  } = req.query;

  //Validate pagination
  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    !Number.isInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid page or limit value",
    });
  }

  const filter = { shopId };

  //Filter by payment
  if (paymentType) {
    if (!["cash", "credit"].includes(paymentType)) {
      return res.status(400).json({
        success: false,
        message: "Payment type must be cash or credit",
      });
    }

    filter.paymentType = paymentType;
  }

  //Filter by seller
  if (soldBy) {
    if (!mongoose.isValidObjectId(soldBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    filter.soldBy = soldBy;
  }

  //Filter by date range using Nigeria time
  if (startDate || endDate) {
    const start = startDate ? getLagosDayStart(startDate) : null;
    const end = endDate ? getLagosDayStart(endDate) : null;

    if ((startDate && !start) || (endDate && !end)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use YYYY-MM-DD format",
      });
    }

    if (start && end && start > end) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date",
      });
    }

    filter.createdAt = {};

    if (start) {
      filter.createdAt.$gte = start;
    }

    if (end) {
      filter.createdAt.$lt = new Date(end.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  //Fetch sales and total count
  const [sales, totalSales] = await Promise.all([
    Sale.find(filter)
      .sort({ createdAt: -1 })
      .limit(limitNumber)
      .skip((pageNumber - 1) * limitNumber)
      .populate("soldBy", "name role")
      .populate("customer", "name phone"),

    Sale.countDocuments(filter),
  ]);

  res.json({
    sales,
    pagination: {
      totalSales,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalSales / limitNumber),
      limit: limitNumber,
    },
  });
};

//
export const getStats = async (req, res) => {
  try {
    const shopId = getShopId(req.user);
    const { startDate, endDate, period } = req.query;

    // 1. Today's sales (preserved for the Dashboard)
    // const todayStart = new Date();
    // todayStart.setHours(0, 0, 0, 0);
    const todayStart = getLagosDayStart(getLagosTodayString());

    const todaySales = await Sale.find({
      shopId,
      createdAt: { $gte: todayStart },
    }).populate("soldBy", "name role");

    const todayTotal = todaySales.reduce(
      (sum, sale) => sum + sale.totalAmount,
      0,
    );

    const todayCount = todaySales.length;

    const todayCash = todaySales
      .filter((sale) => sale.paymentType === "cash")
      .reduce((sum, sale) => sum + sale.totalAmount, 0);

    const todayCredit = todaySales
      .filter((sale) => sale.paymentType === "credit")
      .reduce((sum, sale) => sum + sale.totalAmount, 0);

    // 2. Build the selected reporting period
    // 2. Build the selected reporting period
    const periodFilter = { shopId };

    if (period !== "all") {
      if (startDate || endDate) {
        const start = startDate ? getLagosDayStart(startDate) : null;
        const end = endDate ? getLagosDayStart(endDate) : null;

        if ((startDate && !start) || (endDate && !end)) {
          return res.status(400).json({
            message: "Invalid date. Use YYYY-MM-DD format",
          });
        }

        if (start && end && start > end) {
          return res.status(400).json({
            message: "Start date cannot be after end date",
          });
        }

        periodFilter.createdAt = {};

        if (start) {
          periodFilter.createdAt.$gte = start;
        }

        if (end) {
          periodFilter.createdAt.$lt = new Date(
            end.getTime() + 24 * 60 * 60 * 1000,
          );
        }
      } else {
        // Default reporting period is today in Nigeria
        periodFilter.createdAt = { $gte: todayStart };
      }
    }

    const periodSales = await Sale.find(periodFilter).populate(
      "soldBy",
      "name role",
    );

    const periodTotal = periodSales.reduce(
      (sum, sale) => sum + sale.totalAmount,
      0,
    );

    const periodCount = periodSales.length;

    const periodCash = periodSales
      .filter((sale) => sale.paymentType === "cash")
      .reduce((sum, sale) => sum + sale.totalAmount, 0);

    const periodCredit = periodSales
      .filter((sale) => sale.paymentType === "credit")
      .reduce((sum, sale) => sum + sale.totalAmount, 0);

    // 3. Sales performance by staff for the selected period
    const periodStaffMap = {};

    periodSales.forEach((sale) => {
      const staffId = sale.soldBy?._id?.toString() || "unknown";
      const staffName = sale.soldBy?.name || "Unknown";

      if (!periodStaffMap[staffId]) {
        periodStaffMap[staffId] = {
          staffId,
          name: staffName,
          role: sale.soldBy?.role || "staff",
          totalSales: 0,
          cashSales: 0,
          creditSales: 0,
          transactions: 0,
        };
      }

      periodStaffMap[staffId].totalSales += sale.totalAmount;
      periodStaffMap[staffId].transactions += 1;

      if (sale.paymentType === "cash") {
        periodStaffMap[staffId].cashSales += sale.totalAmount;
      } else {
        periodStaffMap[staffId].creditSales += sale.totalAmount;
      }
    });

    const periodSalesByStaff = Object.values(periodStaffMap).sort(
      (a, b) => b.totalSales - a.totalSales,
    );

    // 4. Current outstanding credit
    const customers = await Customer.find({ shopId });

    const totalCredit = customers.reduce(
      (sum, customer) => sum + customer.totalCredit,
      0,
    );

    // 5. Current stock information
    const lowStock = await Product.countDocuments({
      shopId,
      isActive: true,
      $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
    });

    const totalProducts = await Product.countDocuments({
      shopId,
      isActive: true,
    });

    // 6. All-time sales performance by staff
    const allSales = await Sale.find({ shopId }).populate(
      "soldBy",
      "name role",
    );

    const allStaffMap = {};

    allSales.forEach((sale) => {
      const staffId = sale.soldBy?._id?.toString() || "unknown";
      const staffName = sale.soldBy?.name || "Unknown";

      if (!allStaffMap[staffId]) {
        allStaffMap[staffId] = {
          staffId,
          name: staffName,
          role: sale.soldBy?.role || "staff",
          totalSales: 0,
          creditSales: 0,
          transactions: 0,
        };
      }

      allStaffMap[staffId].totalSales += sale.totalAmount;
      allStaffMap[staffId].transactions += 1;

      if (sale.paymentType === "credit") {
        allStaffMap[staffId].creditSales += sale.totalAmount;
      }
    });

    const allTimeSalesByStaff = Object.values(allStaffMap).sort(
      (a, b) => b.totalSales - a.totalSales,
    );

    // 7. Send response
    res.json({
      // Dashboard: today's figures
      todayTotal,
      todayCount,
      todayCash,
      todayCredit,

      // Reports: selected period figures
      periodTotal,
      periodCount,
      periodCash,
      periodCredit,
      periodSalesByStaff,

      // Current business information
      totalCredit,
      lowStockCount: lowStock,
      totalProducts,

      // All-time staff performance
      allTimeSalesByStaff,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to fetch sales statistics",
    });
  }
};

// export const getStats = async (req, res) => {
//   const shopId = getShopId(req.user);

//   const todayStart = new Date();
//   todayStart.setHours(0, 0, 0, 0);

//   // Today's sales
//   const todaySales = await Sale.find({
//     shopId,
//     createdAt: { $gte: todayStart },
//   }).populate("soldBy", "name role");

//   const todayTotal = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
//   const todayCount = todaySales.length;
//   const todayCash = todaySales
//     .filter((s) => s.paymentType === "cash")
//     .reduce((sum, s) => sum + s.totalAmount, 0);
//   const todayCredit = todaySales
//     .filter((s) => s.paymentType === "credit")
//     .reduce((sum, s) => sum + s.totalAmount, 0);

//   // Sales by Staff (Today)
//   const staffMap = {};
//   todaySales.forEach((sale) => {
//     const staffId = sale.soldBy?._id?.toString() || "unknown";
//     const staffName = sale.soldBy?.name || "Unknown";
//     if (!staffMap[staffId]) {
//       staffMap[staffId] = {
//         staffId,
//         name: staffName,
//         role: sale.soldBy?.role || "staff",
//         totalSales: 0,
//         cashSales: 0,
//         creditSales: 0,
//         transactions: 0,
//       };
//     }
//     staffMap[staffId].totalSales += sale.totalAmount;
//     staffMap[staffId].transactions += 1;
//     if (sale.paymentType === "cash") {
//       staffMap[staffId].cashSales += sale.totalAmount;
//     } else {
//       staffMap[staffId].creditSales += sale.totalAmount;
//     }
//   });

//   const salesByStaff = Object.values(staffMap).sort(
//     (a, b) => b.totalSales - a.totalSales,
//   );

//   // Overall credit
//   const customers = await Customer.find({ shopId });
//   const totalCredit = customers.reduce((sum, c) => sum + c.totalCredit, 0);

//   // Low stock & products
//   const lowStock = await Product.countDocuments({
//     shopId,
//     isActive: true,
//     $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
//   });

//   const totalProducts = await Product.countDocuments({
//     shopId,
//     isActive: true,
//   });

//   // All-time sales by staff (for reports)
//   const allSales = await Sale.find({ shopId }).populate("soldBy", "name role");
//   const allStaffMap = {};
//   allSales.forEach((sale) => {
//     const staffId = sale.soldBy?._id?.toString() || "unknown";
//     const staffName = sale.soldBy?.name || "Unknown";
//     if (!allStaffMap[staffId]) {
//       allStaffMap[staffId] = {
//         staffId,
//         name: staffName,
//         role: sale.soldBy?.role || "staff",
//         totalSales: 0,
//         creditSales: 0,
//         transactions: 0,
//       };
//     }
//     allStaffMap[staffId].totalSales += sale.totalAmount;
//     allStaffMap[staffId].transactions += 1;
//     if (sale.paymentType === "credit") {
//       allStaffMap[staffId].creditSales += sale.totalAmount;
//     }
//   });

//   const allTimeSalesByStaff = Object.values(allStaffMap).sort(
//     (a, b) => b.totalSales - a.totalSales,
//   );

//   res.json({
//     // Dashboard
//     todayTotal,
//     todayCount,
//     todayCash,
//     todayCredit,
//     totalCredit,
//     lowStockCount: lowStock,
//     totalProducts,

//     // Daily Summary & Sales by Staff
//     salesByStaff, // Today's performance per staff
//     allTimeSalesByStaff, // Overall performance per staff
//   });
// };
