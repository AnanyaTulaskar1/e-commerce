const User = require("../models/User");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "secretkey", {
    expiresIn: "1d",
  });
};

const registerUser = async (req, res) => {
  console.log('REGISTER REQUEST BODY:', req.body);
  try {
    const { name, email, password } = req.body;
    console.log('REGISTER PAYLOAD:', { name, email, password: password ? '***' : undefined });

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    console.log('REGISTER: creating user', { name, email });
    const user = await User.create({
      name,
      email,
      password,
    });
    console.log('REGISTER: created user', user._id);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('AUTH ERROR (register):', error);
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('AUTH ERROR (login):', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser }; 