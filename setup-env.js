#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Infinite Uptime V3.0 Environment Variables\n');

// Check if .env.local already exists
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env.local already exists!');
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Do you want to overwrite it? (y/N): ', (answer) => {
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      createEnvFile();
    } else {
      console.log('Setup cancelled.');
    }
    rl.close();
  });
} else {
  createEnvFile();
}

function createEnvFile() {
  const envContent = `# Zoho Books API Configuration
ZOHO_ORG_ID=60032587417
ZOHO_CLIENT_ID=1000.6CANX0P5GEWCVSHT1KCU1D9ABM88ZG
ZOHO_CLIENT_SECRET=0789a711cd2701da17b9f2e10a40fccd0c2b1cc607
ZOHO_REFRESH_TOKEN=1000.dca71c92e9f68fa0c65fd9569dd5e808.f009a2e9f97523a0912456957f6e4660
ZOHO_REDIRECT_URI=http://www.zoho.com/books

# Custom Field IDs for Factory and UAD
ZOHO_FACTORY_CUSTOM_FIELD_ID=2031676000008612118
ZOHO_UAD_CUSTOM_FIELD_ID=2031676000008612122

# Application Configuration
NEXT_PUBLIC_APP_NAME="Infinite Uptime V3.0"
NEXT_PUBLIC_APP_VERSION="3.0.0"

# ⚠️  IMPORTANT: Update the above values with your actual Zoho Books credentials
# You can find these in your Zoho Developer Console and Zoho Books settings
`;

  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env.local file created successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Edit .env.local with your actual Zoho Books credentials');
    console.log('2. Update the custom field IDs if needed');
    console.log('3. Run "npm run dev" to start the application');
    console.log('\n🔒 Security note: .env.local is already in .gitignore and will not be committed');
  } catch (error) {
    console.error('❌ Error creating .env.local file:', error.message);
  }
}
