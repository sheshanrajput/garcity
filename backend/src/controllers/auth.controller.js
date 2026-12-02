const prisma = require('../config/prisma');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken, verifyToken } = require('../utils/jwt');

// Publicly registrable roles (Super Admin is NEVER publicly registrable)
const ALLOWED_REGISTER_ROLES = [
  'BUYER',
  'SELLER',
  'BROKER',
  'DEVELOPER',
  'LEGAL_CONSULTANT',
];

/**
 * Register a new user
 * POST /api/auth/register
 */
async function register(req, res) {
  try {
    const {
      email,
      phone,
      password,
      role: requestedRole,
      firstName,
      lastName,
      // Broker specific
      agencyName,
      licenseNumber,
      reraNumber: brokerRera,
      experienceYears,
      specialization,
      // Developer specific
      companyName,
      registrationNumber,
      reraNumber: devRera,
      establishedYear,
      // Legal consultant specific
      barCouncilNumber,
      qualifications,
      consultationFee,
    } = req.body;

    // 1. Basic validation
    if (!email || !password || !firstName || !lastName || !requestedRole) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Email, password, firstName, lastName, and role are required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const roleUpper = requestedRole.toUpperCase();

    // 2. Validate role
    if (!ALLOWED_REGISTER_ROLES.includes(roleUpper)) {
      return res.status(400).json({
        success: false,
        error: 'InvalidRole',
        message: `Invalid role selected. Allowed roles are: ${ALLOWED_REGISTER_ROLES.join(', ')}`,
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'WeakPassword',
        message: 'Password must be at least 8 characters long',
      });
    }

    // 3. Check for existing user
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          phone ? { phone: phone.trim() } : undefined,
        ].filter(Boolean),
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'UserExists',
        message: 'An account with this email or phone number already exists',
      });
    }

    // 4. Find or create Role record
    let roleRecord = await prisma.role.findUnique({
      where: { name: roleUpper },
    });

    if (!roleRecord) {
      roleRecord = await prisma.role.create({
        data: {
          name: roleUpper,
          displayName: roleUpper.replace('_', ' '),
          description: `${roleUpper.replace('_', ' ')} platform role`,
        },
      });
    }

    // 5. Hash password
    const passwordHash = await hashPassword(password);

    // 6. Create User transaction with Profile and Role-specific records
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          phone: phone ? phone.trim() : null,
          passwordHash,
          roleId: roleRecord.id,
          status: 'PENDING', // All new registrations require admin approval
          profile: {
            create: {
              firstName: firstName.trim(),
              lastName: lastName.trim(),
            },
          },
          registrationApproval: {
            create: {
              status: 'PENDING',
              remarks: `New ${roleUpper} registration pending Super Admin verification.`,
            },
          },
        },
        include: {
          role: true,
          profile: true,
          registrationApproval: true,
        },
      });

      // Role-specific profile initialization
      if (roleUpper === 'BROKER') {
        await tx.brokerProfile.create({
          data: {
            userId: user.id,
            agencyName: agencyName || null,
            licenseNumber: licenseNumber || null,
            reraNumber: brokerRera || null,
            experienceYears: experienceYears ? parseInt(experienceYears, 10) : 0,
            specialization: specialization || null,
          },
        });
      } else if (roleUpper === 'DEVELOPER') {
        await tx.developerProfile.create({
          data: {
            userId: user.id,
            companyName: companyName || `${firstName} ${lastName} Developments`,
            registrationNumber: registrationNumber || null,
            reraNumber: devRera || null,
            establishedYear: establishedYear ? parseInt(establishedYear, 10) : new Date().getFullYear(),
          },
        });
      } else if (roleUpper === 'LEGAL_CONSULTANT') {
        await tx.legalConsultantProfile.create({
          data: {
            userId: user.id,
            barCouncilNumber: barCouncilNumber || 'PENDING_VERIFICATION',
            qualifications: qualifications || 'LLB',
            experienceYears: experienceYears ? parseInt(experienceYears, 10) : 0,
            consultationFee: consultationFee ? parseFloat(consultationFee) : 0,
            specialization: specialization || null,
          },
        });
      }

      // Record system audit log
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'USER_REGISTERED',
          module: 'AUTH',
          details: {
            email: normalizedEmail,
            role: roleUpper,
            status: 'PENDING',
          },
        },
      });

      return user;
    });

    return res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Your account is pending administrator approval.',
      data: {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role.name,
        status: newUser.status,
        profile: {
          firstName: newUser.profile.firstName,
          lastName: newUser.profile.lastName,
        },
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'An error occurred during registration. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * Login user
 * POST /api/auth/login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user with relations
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        role: true,
        profile: true,
        registrationApproval: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'InvalidCredentials',
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'InvalidCredentials',
        message: 'Invalid email or password',
      });
    }

    // Status checks
    if (user.status === 'DEACTIVATED') {
      return res.status(403).json({
        success: false,
        error: 'AccountDeactivated',
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        error: 'AccountSuspended',
        message: 'Your account has been suspended by the administrator.',
      });
    }

    if (user.status === 'REJECTED') {
      const reason = user.registrationApproval?.rejectionReason || 'Application was not approved.';
      return res.status(403).json({
        success: false,
        error: 'AccountRejected',
        message: 'Your account registration was rejected.',
        rejectionReason: reason,
        canResubmit: true,
      });
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role.name,
      status: user.status,
    });

    // Record login audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_LOGIN',
        module: 'AUTH',
        details: {
          email: user.email,
          role: user.role.name,
          status: user.status,
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: user.status === 'PENDING'
        ? 'Login successful. Note: Your account is currently pending administrator approval.'
        : 'Login successful',
      token,
      data: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
        status: user.status,
        avatarUrl: user.avatarUrl,
        profile: user.profile
          ? {
              firstName: user.profile.firstName,
              lastName: user.profile.lastName,
              city: user.profile.city,
              state: user.profile.state,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'An error occurred during login. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * Get current authenticated user details
 * GET /api/auth/me
 */
async function me(req, res) {
  try {
    const user = req.user;

    return res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role?.name || user.role,
        status: user.status,
        avatarUrl: user.avatarUrl,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        profile: user.profile,
        registrationApproval: user.registrationApproval,
        brokerProfile: user.brokerProfile,
        developerProfile: user.developerProfile,
        legalConsultantProfile: user.legalConsultantProfile,
      },
    });
  } catch (error) {
    console.error('Me endpoint error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve profile',
    });
  }
}

/**
 * Logout user
 * POST /api/auth/logout
 */
async function logout(req, res) {
  try {
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'USER_LOGOUT',
          module: 'AUTH',
          details: { email: req.user.email },
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to complete logout',
    });
  }
}

/**
 * Forgot password request
 * POST /api/auth/forgot-password
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Email is required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Do not reveal user existence for security
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, password reset instructions have been generated.',
      });
    }

    // Generate reset token valid for 1 hour
    const resetToken = generateToken(
      { userId: user.id, email: user.email, purpose: 'PASSWORD_RESET' },
      '1h'
    );

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        module: 'AUTH',
        details: { email: user.email },
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Password reset instructions have been sent.',
      // In development environment, provide reset token for testing
      developmentResetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to process password reset request',
    });
  }
}

/**
 * Reset password with token
 * POST /api/auth/reset-password
 */
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Reset token and new password are required',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'WeakPassword',
        message: 'New password must be at least 8 characters long',
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(400).json({
        success: false,
        error: 'InvalidToken',
        message: 'Password reset token is invalid or has expired',
      });
    }

    if (decoded.purpose !== 'PASSWORD_RESET') {
      return res.status(400).json({
        success: false,
        error: 'InvalidToken',
        message: 'Invalid token purpose',
      });
    }

    const newPasswordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { passwordHash: newPasswordHash },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: decoded.userId,
        action: 'PASSWORD_RESET_COMPLETED',
        module: 'AUTH',
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now login with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to reset password',
    });
  }
}

module.exports = {
  register,
  login,
  me,
  logout,
  forgotPassword,
  resetPassword,
};
