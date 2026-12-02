#!/bin/bash

# Bitsnlogic Content Agent - Cloud Native Setup Script
echo "🚀 Setting up Bitsnlogic Content Agent for cloud-native deployment..."

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Git, Node.js, and npm are installed."

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ Created .env file. Please edit it with your API keys."
else
    echo "✅ .env file already exists."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Install Playwright browsers
echo "🌐 Installing Playwright browsers..."
npx playwright install chromium

# Create data directory
mkdir -p data

# Copy cloud config
echo "⚙️ Setting up cloud configuration..."
cp config-cloud.json config.json

echo "✅ Setup complete!"
echo ""
echo "🔧 Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Configure YouTube API at https://console.cloud.google.com/"
echo "3. Push to GitHub to enable GitHub Actions"
echo "4. Monitor runs at https://github.com/YOUR_USERNAME/bitslogic-reel-automation/actions"
echo ""
echo "📖 For detailed instructions, see README-CLOUD.md"