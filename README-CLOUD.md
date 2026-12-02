# Bitsnlogic Content Agent - Cloud Native Version

This is a cloud-native adaptation of the Bitsnlogic Content Agent, designed to run entirely on GitHub Actions without any local resource usage.

## 🚀 Key Changes

### 1. Cloud-Native LLM Integration
- **Original**: Uses Claude Code CLI (requires local login)
- **Cloud Version**: Uses API calls (supports Anthropic, OpenAI, and other providers)

### 2. Headless Browser Automation
- **Original**: Interactive Chrome via Playwright MCP
- **Cloud Version**: Headless Chrome automation

### 3. Simplified Video Engine
- **Original**: Complex `../tech-shorts` engine with TSX/Remotion
- **Cloud Version**: Simplified placeholder engine that can be extended with real TTS and video services

### 4. GitHub Actions Orchestration
- **Original**: Local Node.js scheduling
- **Cloud Version**: GitHub Actions cron jobs

## 📋 Setup Instructions

### 1. Create GitHub Repository
```bash
# Fork this repository to your account
# Then clone locally
git clone https://github.com/YOUR_USERNAME/bitslogic-reel-automation.git
cd bitslogic-reel-automation
```

### 2. Configure GitHub Secrets
Go to your repository → Settings → Secrets and add:

```bash
# Required
YT_API_KEY=your_youtube_data_api_key
YT_CLIENT_ID=your_youtube_oauth_client_id
YT_CLIENT_SECRET=your_youtube_oauth_client_secret
ANTHROPIC_API_KEY=your_anthropic_api_key

# Optional
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
OPENAI_API_KEY=your_openai_api_key
```

### 3. Configure YouTube API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **YouTube Data API v3** and **YouTube Analytics API**
4. Create API key for research
5. Create OAuth 2.0 credentials (Desktop app type)
6. Add yourself as a test user

### 4. Configure Environment Variables
```bash
# Copy and configure
cp config-cloud.json config.json
```

### 5. Push to GitHub
```bash
git add .
git commit -m "Setup cloud-native version"
git push origin main
```

## 🎯 Workflow Triggers

The agent runs automatically:
- **Daily at 6 AM**: Full pipeline (research → publish)
- **Every 30 minutes**: Check for approvals and publish scheduled videos

You can also manually trigger:
- `run`: Full pipeline
- `tick`: Check approvals and publish
- `plan`: Research and script only (cheap test)
- `status`: Show current status

## 🔧 Configuration

### API Provider Setup
Edit `config.json` to choose your LLM provider:

```json
{
  "models": {
    "provider": "anthropic", // or "openai"
    "text": "claude-3-sonnet-20240229",
    "video": "claude-3-opus-20240229"
  }
}
```

### Research Configuration
```json
{
  "research": {
    "mode": "api", // Use YouTube API instead of browser
    "channels": ["@techchannel1", "@techchannel2"],
    "searches": ["technology explained", "how it works", "tech facts"]
  }
}
```

### Video Engine Configuration
```json
{
  "video": {
    "engine": "cloud",
    "voice": "af_heart",
    "project": "./tech-shorts"
  }
}
```

## 📊 Monitoring

### GitHub Actions Dashboard
- View runs at: `https://github.com/YOUR_USERNAME/bitslogic-reel-/actions`
- Check logs for debugging

### Data Storage
- **Logs**: Available as artifacts for 7 days
- **Data Files**: Available as artifacts for 30 days
- **Output Videos**: Stored in `tech-shorts/output/`

### Telegram Integration
Optional: Set up Telegram for mobile approvals:
1. Create bot with @BotFather
2. Get bot token
3. Run `node agent.mjs telegram-id` to get chat ID

## 💡 Cost Optimization

### LLM Usage
- **Text agents**: Use cheaper models (Sonnet)
- **Video agents**: Use expensive models (Opus) only when needed
- **API keys**: Rotate multiple keys for rate limiting

### YouTube API
- Free tier: 10,000 units/day
- Monitor usage in Google Cloud Console

### Storage
- GitHub Actions artifacts have retention limits
- Consider cloud storage for long-term video storage

## 🔧 Troubleshooting

### Common Issues
1. **API Rate Limits**: Add retry logic or use multiple API keys
2. **Browser Issues**: Ensure Playwright browsers are installed
3. **Video Rendering**: Check FFmpeg availability in GitHub Actions
4. **YouTube Uploads**: May require manual verification initially

### Debug Mode
Enable debug logging:
```bash
export DEBUG=true
```

## 🚀 Next Steps

### 1. Real Video Engine Integration
Replace placeholder video generation with:
- ElevenLabs for voice generation
- D-ID for AI avatar videos
- Runway/Stable Diffusion for scene generation

### 2. Multi-Platform Publishing
Extend to:
- Instagram Reels
- TikTok
- Shorts on other platforms

### 3. Analytics Dashboard
Build a custom dashboard for:
- Performance tracking
- Content insights
- A/B testing results

## 📝 Notes

- This is a working prototype that can be extended
- Video generation is currently placeholder-based
- Start with `plan` command to test without video rendering
- Monitor costs as LLM usage can be expensive

---

**Happy automating! 🎬**