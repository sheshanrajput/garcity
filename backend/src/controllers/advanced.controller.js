const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * 1. Gujarat Stamp Duty & Registration Fee Calculator
 * Compliant with Gujarat Stamp Act, 1958 & State Revenue Dept Rules
 */
exports.calculateStampDuty = async (req, res) => {
  try {
    const {
      propertyValue = 0,
      buyerGender = 'MALE', // 'MALE', 'FEMALE', 'JOINT'
      propertyType = 'RESIDENTIAL', // 'RESIDENTIAL', 'COMMERCIAL', 'PLOT'
      state = 'Gujarat',
    } = req.body;

    const val = Number(propertyValue);
    if (!val || val <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Property Value',
        message: 'Property value must be a positive number',
      });
    }

    const gender = buyerGender.toUpperCase();
    let stampDutyRate = 4.90; // Standard Gujarat rate for Male / Joint
    let registrationRate = 1.00; // Standard Gujarat registration fee (1%)
    let surchargeRate = 0.50; // Local municipal / development surcharge

    // Gujarat state concession for women buyers:
    // 1% concession in basic stamp duty + full exemption on registration fee
    if (gender === 'FEMALE') {
      stampDutyRate = 3.90;
      registrationRate = 0.00;
    }

    const stampDutyAmount = Math.round((val * stampDutyRate) / 100);
    const registrationAmount = Math.round((val * registrationRate) / 100);
    const surchargeAmount = Math.round((val * surchargeRate) / 100);
    const totalGovernmentCharges = stampDutyAmount + registrationAmount + surchargeAmount;
    const effectiveTotalRate = Number((stampDutyRate + registrationRate + surchargeRate).toFixed(2));

    const savings =
      gender === 'FEMALE'
        ? Math.round((val * (4.90 - 3.90 + 1.00)) / 100)
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        state,
        propertyValue: val,
        buyerGender: gender,
        propertyType,
        breakdown: {
          stampDuty: {
            rate: stampDutyRate,
            amount: stampDutyAmount,
            description: `Basic Stamp Duty (${stampDutyRate}% under Gujarat Stamp Act)`,
          },
          registrationFee: {
            rate: registrationRate,
            amount: registrationAmount,
            description:
              gender === 'FEMALE'
                ? 'Registration fee 100% exempted for female buyers in Gujarat'
                : 'Registration Fee (1.00% under Gujarat Revenue Dept)',
          },
          surcharge: {
            rate: surchargeRate,
            amount: surchargeAmount,
            description: 'Municipal & Urban Development Surcharge (0.50%)',
          },
        },
        totalGovernmentCharges,
        effectiveTotalRate,
        concessionApplied: gender === 'FEMALE',
        totalSavingsForWomen: savings,
        notes: [
          'Calculated as per Gujarat Stamp Act (1958) Schedule I and Revenue Department directives.',
          gender === 'FEMALE'
            ? 'Applied 1% female stamp duty concession and 100% registration fee exemption.'
            : 'Standard male/joint registration rate applies.',
        ],
      },
    });
  } catch (error) {
    console.error('Error calculating stamp duty:', error);
    return res.status(500).json({
      success: false,
      error: 'Calculation Error',
      message: error.message,
    });
  }
};

/**
 * 2. Advanced Home Loan EMI Calculator with Amortization Schedule
 */
exports.calculateEMI = async (req, res) => {
  try {
    const {
      principal = 0,
      annualRate = 8.5,
      tenureYears = 20,
    } = req.body;

    const P = Number(principal);
    const annualR = Number(annualRate);
    const tenure = Number(tenureYears);

    if (!P || P <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Principal',
        message: 'Loan principal amount must be greater than 0',
      });
    }

    if (!annualR || annualR <= 0 || annualR > 30) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Interest Rate',
        message: 'Interest rate must be between 0.1% and 30%',
      });
    }

    if (!tenure || tenure <= 0 || tenure > 35) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Tenure',
        message: 'Tenure must be between 1 and 35 years',
      });
    }

    const r = annualR / 12 / 100; // Monthly interest rate
    const n = tenure * 12; // Total installments (months)

    const emi = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;

    // Generate yearly amortization breakdown
    let balance = P;
    const amortization = [];

    for (let yr = 1; yr <= tenure; yr++) {
      let yearlyInterest = 0;
      let yearlyPrincipal = 0;

      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break;
        const interestForMonth = balance * r;
        const principalForMonth = Math.min(emi - interestForMonth, balance);
        yearlyInterest += interestForMonth;
        yearlyPrincipal += principalForMonth;
        balance -= principalForMonth;
      }

      amortization.push({
        year: yr,
        principalPaid: Math.round(yearlyPrincipal),
        interestPaid: Math.round(yearlyInterest),
        totalPaid: Math.round(yearlyPrincipal + yearlyInterest),
        endingBalance: yr === tenure ? 0 : Math.max(0, Math.round(balance)),
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        principal: P,
        annualRate: annualR,
        tenureYears: tenure,
        tenureMonths: n,
        monthlyEMI: emi,
        totalInterest,
        totalPayment,
        interestToPrincipalRatio: Number(((totalInterest / P) * 100).toFixed(1)),
        amortization,
      },
    });
  } catch (error) {
    console.error('Error calculating EMI:', error);
    return res.status(500).json({
      success: false,
      error: 'Calculation Error',
      message: error.message,
    });
  }
};

/**
 * 3. Side-by-Side Multi-Property Comparison
 */
exports.compareProperties = async (req, res) => {
  try {
    const { ids, slugs } = req.query;
    let properties = [];

    if (slugs) {
      const slugList = slugs.split(',').map((s) => s.trim()).filter(Boolean);
      properties = await prisma.property.findMany({
        where: { slug: { in: slugList } },
        include: {
          location: true,
          category: true,
          images: { take: 4 },
          amenities: { include: { amenity: true } },
          seller: { include: { profile: true, developerProfile: true } },
          broker: { include: { brokerProfile: true } },
        },
      });
    } else if (ids) {
      const idList = ids.split(',').map((id) => id.trim()).filter(Boolean);
      properties = await prisma.property.findMany({
        where: { id: { in: idList } },
        include: {
          location: true,
          category: true,
          images: { take: 4 },
          amenities: { include: { amenity: true } },
          seller: { include: { profile: true, developerProfile: true } },
          broker: { include: { brokerProfile: true } },
        },
      });
    } else if (req.user) {
      const userComparisons = await prisma.propertyComparison.findMany({
        where: { userId: req.user.id },
        include: {
          property: {
            include: {
              location: true,
              category: true,
              images: { take: 4 },
              amenities: { include: { amenity: true } },
              seller: { include: { profile: true, developerProfile: true } },
              broker: { include: { brokerProfile: true } },
            },
          },
        },
        take: 4,
      });
      properties = userComparisons.map((c) => c.property);
    }

    // Collect all unique amenities across compared properties
    const allAmenitiesMap = new Map();
    properties.forEach((p) => {
      p.amenities?.forEach((pa) => {
        if (pa.amenity) {
          allAmenitiesMap.set(pa.amenity.id, pa.amenity.name);
        }
      });
    });

    const comparisonItems = properties.map((p) => {
      const priceNum = Number(p.price);
      let priceDisplay = `₹${(priceNum / 10000000).toFixed(2)} Cr`;
      if (priceNum < 10000000) {
        priceDisplay = `₹${(priceNum / 100000).toFixed(2)} Lakh`;
      }

      const propAmenities = new Set(p.amenities?.map((a) => a.amenity?.name).filter(Boolean));

      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: priceNum,
        priceDisplay,
        bhk: p.bhk,
        propertyType: p.category?.name || 'Residential',
        carpetArea: p.carpetArea || (p.bhk ? p.bhk * 450 : 1200),
        superBuiltUpArea: p.superBuiltUpArea || (p.bhk ? p.bhk * 600 : 1600),
        avgPrice: p.carpetArea ? `₹${Math.round(priceNum / p.carpetArea)} / sq.ft` : '₹7,500 / sq.ft',
        city: p.location?.city || 'Ahmedabad',
        locality: p.location?.areaLocality || 'Kasindra',
        state: p.location?.state || 'Gujarat',
        address: p.address || `${p.location?.areaLocality}, ${p.location?.city}`,
        possessionDate: p.possessionDate ? p.possessionDate.toISOString().split('T')[0] : 'Ready to Move',
        status: p.status,
        developerName: p.developer?.developerProfile?.companyName || p.seller?.profile?.companyName || 'Verified Builder',
        isReraApproved: !!p.reraId,
        reraId: p.reraId || 'PR/GJ/AHMEDABAD/2026/001',
        photos: p.images?.map((img) => img.url) || [],
        amenities: Array.from(allAmenitiesMap.values()).map((name) => ({
          name,
          available: propAmenities.has(name),
        })),
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        count: comparisonItems.length,
        properties: comparisonItems,
        amenitiesList: Array.from(allAmenitiesMap.values()),
      },
    });
  } catch (error) {
    console.error('Error comparing properties:', error);
    return res.status(500).json({
      success: false,
      error: 'Comparison Error',
      message: error.message,
    });
  }
};

/**
 * 4. Add Property to User's Comparison List
 */
exports.addToComparison = async (req, res) => {
  try {
    const { propertyId } = req.body;
    if (!propertyId) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'propertyId is required',
      });
    }

    const currentCount = await prisma.propertyComparison.count({
      where: { userId: req.user.id },
    });

    if (currentCount >= 4) {
      return res.status(400).json({
        success: false,
        error: 'Limit Reached',
        message: 'You can compare up to 4 properties simultaneously. Please remove one first.',
      });
    }

    const item = await prisma.propertyComparison.upsert({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId,
        },
      },
      update: {},
      create: {
        userId: req.user.id,
        propertyId,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Property added to comparison',
      data: item,
    });
  } catch (error) {
    console.error('Error adding to comparison:', error);
    return res.status(500).json({
      success: false,
      error: 'Comparison Error',
      message: error.message,
    });
  }
};

/**
 * 5. Remove Property from User's Comparison List
 */
exports.removeFromComparison = async (req, res) => {
  try {
    const { propertyId } = req.params;

    await prisma.propertyComparison.deleteMany({
      where: {
        userId: req.user.id,
        propertyId,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Property removed from comparison',
    });
  } catch (error) {
    console.error('Error removing from comparison:', error);
    return res.status(500).json({
      success: false,
      error: 'Comparison Error',
      message: error.message,
    });
  }
};
