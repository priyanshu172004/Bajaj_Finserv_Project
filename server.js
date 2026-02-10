const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 7000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  message: { is_success: false, message: 'Rate limit exceeded' }
});
app.use(limiter);

const OFFICIAL_EMAIL = "priyanshu1183.be23@chitkara.edu.in";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

function generateFibonacci(n) {
  if (n <= 0) return [];
  if (n === 1) return [0];
  
  const fib = [0, 1];
  while (fib.length < n) {
    fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  }
  return fib;
}

function isPrime(num) {
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  
  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function filterPrimes(arr) {
  return arr.filter(num => isPrime(num));
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  return arr.reduce((acc, num) => lcm(acc, num));
}

function calculateHCF(arr) {
  return arr.reduce((acc, num) => gcd(acc, num));
}

async function getAIResponse(question) {
  try {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return 'Unknown';
    }

    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
    });
    
    const prompt = `${question}. Respond with exactly one word.`;
    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text().trim().replace(/[^\w]/g, '');
    
    return aiResponse || 'Unknown';
  } catch (error) {
    console.log('AI Error:', error.message);
    return 'Unknown';
  }
}

function validateRequest(body) {
  const keys = Object.keys(body);
  if (keys.length !== 1) {
    return { valid: false, message: 'Request must contain exactly one key' };
  }

  const key = keys[0];
  const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
  
  if (!validKeys.includes(key)) {
    return { valid: false, message: 'Invalid key' };
  }

  const value = body[key];

  switch (key) {
    case 'fibonacci':
      if (!Number.isInteger(value) || value < 0 || value > 1000) {
        return { valid: false, message: 'Fibonacci input must be a non-negative integer <= 1000' };
      }
      break;
    case 'prime':
      if (!Array.isArray(value) || value.length === 0 || value.length > 1000) {
        return { valid: false, message: 'Prime input must be a non-empty array <= 1000 elements' };
      }
      if (!value.every(n => Number.isInteger(n) && n >= 0)) {
        return { valid: false, message: 'Prime array must contain only non-negative integers' };
      }
      break;
    case 'lcm':
    case 'hcf':
      if (!Array.isArray(value) || value.length === 0 || value.length > 1000) {
        return { valid: false, message: `${key.toUpperCase()} input must be a non-empty array <= 1000 elements` };
      }
      if (!value.every(n => Number.isInteger(n) && n > 0)) {
        return { valid: false, message: `${key.toUpperCase()} array must contain only positive integers` };
      }
      break;
    case 'AI':
      if (typeof value !== 'string' || value.trim().length === 0 || value.length > 1000) {
        return { valid: false, message: 'AI input must be a non-empty string <= 1000 characters' };
      }
      break;
  }

  return { valid: true };
}

app.post('/bfhl', async (req, res) => {
  try {
    const validation = validateRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        is_success: false,
        message: validation.message
      });
    }

    const key = Object.keys(req.body)[0];
    const value = req.body[key];
    let data;

    switch (key) {
      case 'fibonacci':
        data = generateFibonacci(value);
        break;
      case 'prime':
        data = filterPrimes(value);
        break;
      case 'lcm':
        data = calculateLCM(value);
        break;
      case 'hcf':
        data = calculateHCF(value);
        break;
      case 'AI':
        data = await getAIResponse(value);
        break;
    }

    res.json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data
    });

  } catch (error) {
    res.status(500).json({
      is_success: false,
      message: 'Internal server error'
    });
  }
});

app.get('/health', (req, res) => {
  res.json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    message: 'Endpoint not found'
  });
});

app.use((error, req, res, next) => {
  res.status(500).json({
    is_success: false,
    message: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;