# 🔑 Gemini AI API Setup Guide

## **Why Character Generation is Failing**

The "Failed to generate characters" error occurs because the **Gemini API key is not configured**. This is required for the AI-powered character generation feature.

## **🚀 Quick Setup**

### **Step 1: Get Your Gemini API Key**

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### **Step 2: Configure Environment Variable**

Create a `.env.local` file in your project root:

```bash
# Create the environment file
touch .env.local
```

Add your API key to `.env.local`:

```env
GEMINI_API_KEY=your_actual_api_key_here
```

**⚠️ Important:** Replace `your_actual_api_key_here` with the real API key you copied.

### **Step 3: Restart the Development Server**

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm run dev
```

## **🔍 Verification**

After setup, you should see:
- ✅ No more "Failed to generate characters" errors
- ✅ AI character generation works properly
- ✅ Characters are created with personality traits, backgrounds, etc.

## **🛠️ Troubleshooting**

### **Still Getting Errors?**

1. **Check if the file exists:**
   ```bash
   ls -la .env.local
   ```

2. **Verify the API key format:**
   - Should start with `AIza...`
   - No quotes around the key
   - No spaces around the `=` sign

3. **Check server logs:**
   - Look for "Gemini API key is not configured" messages
   - Verify the key is being read

### **Common Issues**

- **File not found:** Make sure `.env.local` is in the project root (same folder as `package.json`)
- **Wrong file name:** Must be exactly `.env.local` (not `.env` or `.env.example`)
- **Server not restarted:** Environment variables require a server restart
- **API key invalid:** Double-check the key from Google AI Studio

## **🔒 Security Notes**

- **Never commit `.env.local` to version control**
- **Keep your API key private**
- **The `.env.local` file is already in `.gitignore`**

## **💡 Alternative: Use Demo Data**

If you don't want to set up Gemini right now, you can:
1. Create story nodes manually in the workbook
2. Add characters manually using the "Add Character" button
3. The AI generation will work once you add the API key

## **🎯 Next Steps**

Once configured:
1. Select a workbook and storyline
2. Click the "Generate using AI" button (wand icon)
3. Watch as AI creates diverse characters with full personalities!
4. Customize and edit the generated characters as needed

---

**Need help?** Check the console logs for detailed error messages after setting up the API key.
