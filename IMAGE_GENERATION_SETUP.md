# 🎨 Image Generation Setup Guide

## **Overview**
StoryForge AI now supports AI-powered image generation for your story scenes! You can generate cinematic images based on your story content and custom parameters.

## **Available APIs**

### **1. OpenAI DALL-E 3** (Recommended)
- **Quality**: Highest quality images
- **Ease of Use**: Very simple API
- **Pricing**: $0.04 per image (1024x1024)
- **Best For**: Professional quality, cinematic scenes

### **2. Stability AI**
- **Quality**: Professional quality
- **Ease of Use**: Good API
- **Pricing**: $0.002 per image
- **Best For**: Cost-effective, high volume

### **3. Replicate** (Currently Implemented)
- **Quality**: Excellent (SDXL, Midjourney-style models)
- **Ease of Use**: Good API
- **Pricing**: $0.01-0.05 per image
- **Best For**: Best balance of quality and cost

## **Setup Instructions**

### **Option 1: Replicate (Recommended for Start)**

1. **Sign up at [replicate.com](https://replicate.com)**
   - Free tier available
   - No credit card required initially

2. **Get your API token**
   - Go to Account Settings
   - Copy your API token

3. **Add to environment variables**
   ```bash
   # .env.local
   REPLICATE_API_TOKEN=your_token_here
   ```

4. **Test the API**
   - Restart your development server
   - Try generating an image from the Video Scene Generator

### **Option 2: OpenAI DALL-E 3**

1. **Get OpenAI API key**
   - Visit [platform.openai.com](https://platform.openai.com)
   - Create account and get API key

2. **Add to environment variables**
   ```bash
   # .env.local
   OPENAI_API_KEY=your_key_here
   ```

3. **Update the API endpoint** (requires code changes)

### **Option 3: Stability AI**

1. **Get Stability API key**
   - Visit [platform.stability.ai](https://platform.stability.ai)
   - Create account and get API key

2. **Add to environment variables**
   ```bash
   # .env.local
   STABILITY_API_KEY=your_key_here
   ```

## **Usage**

### **From Video Scene Generator**
1. Click the video icon on any story node
2. Customize your scene parameters
3. Click "Generate Scene"
4. Use the generated scene description to create an image prompt
5. Generate the image with your preferred style

### **Direct API Usage**
```bash
# Generate an image
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A mysterious library at night with warm lighting",
    "style": "cinematic",
    "size": "1024x1024"
  }'

# Check status
curl "http://localhost:3000/api/generate-image?id=your_prediction_id"
```

## **Image Generation Parameters**

- **Prompt**: Your scene description
- **Style**: cinematic, artistic, realistic, etc.
- **Size**: 512x512, 1024x1024, 1024x1792, etc.
- **Quality**: High, standard, draft
- **Model**: SDXL, Midjourney-style, etc.

## **Cost Estimates**

| Service | Cost per Image | Monthly Cost (100 images) |
|---------|----------------|---------------------------|
| Replicate | $0.01-0.05 | $1-5 |
| Stability AI | $0.002 | $0.20 |
| OpenAI DALL-E 3 | $0.04 | $4 |

## **Troubleshooting**

### **Common Issues**
1. **API key not found**: Check your `.env.local` file
2. **Rate limits**: Wait between requests
3. **Image quality**: Adjust prompts and parameters
4. **Generation time**: Can take 10-30 seconds

### **Best Practices**
1. **Clear prompts**: Be specific about what you want
2. **Style consistency**: Use consistent terminology
3. **Negative prompts**: Specify what you don't want
4. **Iterative refinement**: Generate multiple versions

## **Next Steps**

Once you have image generation working:
1. **Integrate with character avatars**
2. **Add scene thumbnails**
3. **Create story visualizations**
4. **Build image galleries**

## **Support**

- **Replicate**: [docs.replicate.com](https://docs.replicate.com)
- **OpenAI**: [platform.openai.com/docs](https://platform.openai.com/docs)
- **Stability AI**: [platform.stability.ai/docs](https://platform.stability.ai/docs)

---

**Happy Image Generating! 🎨✨**
