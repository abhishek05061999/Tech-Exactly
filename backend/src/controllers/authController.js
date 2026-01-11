const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const mockDB = require('../utils/mockDB');

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, tenantName, businessType } = req.body;

    // Validate input
    if (!firstName || !lastName || !email || !password || !tenantName || !businessType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if user already exists
    const existingUser = mockDB.findUser({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Create tenant
    const tenant = mockDB.saveTenant({
      name: tenantName,
      email,
      businessType,
      status: 'active',
      subscription: {
        plan: 'free',
        active: true,
        startDate: new Date(),
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = mockDB.saveUser({
      tenantId: tenant._id,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'owner',
      status: 'active'
    });

    // Generate token
    const token = generateToken({
      userId: user._id,
      tenantId: tenant._id,
      email: user.email,
      role: user.role
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // Find user
    const user = mockDB.findUserWithPassword(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken({
      userId: user._id,
      tenantId: user.tenantId,
      email: user.email,
      role: user.role
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

module.exports = {
  register,
  login
};
