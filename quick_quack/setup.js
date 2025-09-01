#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('\n🦆 QuickQuack Setup Script 🦆\n');
console.log('Setting up your MERN chat application...\n');

// Color functions for console output
const colors = {
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function step(number, title) {
    log(`\n${number}. ${title}`, 'blue');
    log('─'.repeat(50), 'blue');
}

try {
    step('1', 'Installing root dependencies');
    execSync('npm install', { stdio: 'inherit', cwd: __dirname });
    log('✅ Root dependencies installed!', 'green');

    step('2', 'Installing server dependencies');
    const serverPath = path.join(__dirname, 'server');
    if (fs.existsSync(serverPath)) {
        execSync('npm install', { stdio: 'inherit', cwd: serverPath });
        log('✅ Server dependencies installed!', 'green');
    } else {
        log('⚠️  Server directory not found!', 'yellow');
    }

    step('3', 'Installing client dependencies');
    const clientPath = path.join(__dirname, 'client');
    if (fs.existsSync(clientPath)) {
        execSync('npm install', { stdio: 'inherit', cwd: clientPath });
        log('✅ Client dependencies installed!', 'green');
    } else {
        log('⚠️  Client directory not found!', 'yellow');
    }

    step('4', 'Checking environment configuration');
    const envPath = path.join(serverPath, '.env');
    if (!fs.existsSync(envPath)) {
        log('⚠️  Environment file not found. Creating template...', 'yellow');
        const envTemplate = `PORT=5000
MONGODB_URI=mongodb://localhost:27017/quickquack
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development`;
        
        fs.writeFileSync(envPath, envTemplate);
        log('✅ Template .env file created in server directory!', 'green');
        log('📝 Please update the .env file with your actual values.', 'yellow');
    } else {
        log('✅ Environment file found!', 'green');
    }

    // Success message
    log('\n🎉 Setup completed successfully!', 'bold');
    log('\nNext steps:', 'blue');
    log('1. Make sure MongoDB is running', 'reset');
    log('2. Update the .env file in the server directory if needed', 'reset');
    log('3. Run "npm run dev" to start both servers', 'green');
    log('\nAvailable commands:', 'blue');
    log('• npm run dev        - Start both backend and frontend', 'reset');
    log('• npm run server-only - Start only backend server', 'reset');
    log('• npm run client-only - Start only frontend server', 'reset');
    log('\nHappy coding! 🚀', 'green');

} catch (error) {
    log('\n❌ Setup failed!', 'red');
    log(`Error: ${error.message}`, 'red');
    log('\nPlease install dependencies manually:', 'yellow');
    log('1. npm install (in root directory)', 'reset');
    log('2. cd server && npm install', 'reset');
    log('3. cd ../client && npm install', 'reset');
    process.exit(1);
}
