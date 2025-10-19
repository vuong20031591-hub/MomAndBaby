/**
 * AI Service using Groq and Imagine.art
 * Generate handbook article content and images
 */

const Groq = require('groq-sdk');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const Setting = require('../models/Setting');

// Check if API keys are configured
if (!process.env.GROQ_API_KEY) {
  console.warn('WARNING: GROQ_API_KEY not found in environment variables');
}
// Note: IMAGINE_API_KEY is now configured via Admin Settings page (database)

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Get API key from database only (no env fallback)
 * @param {string} keyName - Setting key name
 * @returns {Promise<string|null>} API key or null
 */
async function getApiKey(keyName) {
  try {
    const dbValue = await Setting.getValue(keyName);
    if (dbValue) {
      return dbValue;
    }
    
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Generate image using Imagine.art API with Pollinations.ai fallback
 * @param {string} prompt - Image generation prompt (English)
 * @returns {Promise<string>} Image URL
 */
async function generateImageWithGemini(prompt) {
  const cleanPrompt = prompt.trim();
  
  // Get Imagine.art API key from database only
  const imagineApiKey = await getApiKey('IMAGINE_API_KEY');
  
  // Check if Imagine.art API key is available
  if (!imagineApiKey) {
    const encodedPrompt = encodeURIComponent(cleanPrompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?nologo=true&width=800&height=600`;
    return imageUrl;
  }
  
  // Try Imagine.art first (professional quality)
  try {
    
    // Prepare form data
    const form = new FormData();
    form.append('prompt', cleanPrompt);
    form.append('style', 'flux-dev');
    form.append('aspect_ratio', '16:9');
    
    // Call Imagine.art API
    const response = await axios.post(
      'https://api.vyro.ai/v2/image/generations',
      form,
      {
        headers: {
          ...form.getHeaders(),
          'Authorization': `Bearer ${imagineApiKey}`
        },
        responseType: 'arraybuffer',
        timeout: 30000
      }
    );
    
    
    // Create uploads directory if not exists
    const uploadsDir = path.join(__dirname, '../../uploads/images');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const filename = `imagine_${timestamp}_${randomStr}.png`;
    const filepath = path.join(uploadsDir, filename);
    
    // Save image to file
    fs.writeFileSync(filepath, response.data);
    
    // Return URL
    const imageUrl = `http://localhost:5001/uploads/images/${filename}`;
    
    return imageUrl;
  } catch (imagineError) {
    // Log Imagine.art error
    if (imagineError.response?.data) {
      try {
        const errorData = imagineError.response.data.toString();
      } catch (e) {
        // Ignore parsing errors
      }
    }
    
    // Fallback to Pollinations.ai
    
    try {
      const encodedPrompt = encodeURIComponent(cleanPrompt);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?nologo=true&width=800&height=600`;
      
      
      return imageUrl;
    } catch (pollinationsError) {
      throw new Error('Both Imagine.art and Pollinations.ai failed to generate image');
    }
  }
}

/**
 * Generate handbook article using AI with SEO optimization
 * @param {Object} params - Generation parameters
 * @param {string} params.categoryId - Category ID (e.g., 'pregnancy-care')
 * @param {string} params.topic - Article topic (e.g., 'Tuần 1 thai kỳ')
 * @returns {Promise<Object>} Generated article data with SEO optimization
 */
async function generateArticle({ categoryId, topic }) {
  try {
    const prompt = `Tạo bài viết cẩm nang CHI TIẾT được tối ưu SEO 2025 về: "${topic}"

Trả về ĐÚNG format JSON sau (KHÔNG thêm text giải thích):

{
  "articleId": "slug-viet-khong-dau",
  "title": "Tiêu đề hấp dẫn có từ khóa chính (50-60 ký tự)",
  "metaDescription": "Mô tả SEO thu hút 140-160 ký tự, có từ khóa chính",
  "focusKeyword": "từ khóa chính",
  "description": "Mô tả ngắn gọn 100-200 ký tự",
  "thumbnail": "https://images.unsplash.com/photo-1234567890",
  "tags": ["tag1", "tag2", "tag3"],
  "references": ["https://source1.com", "https://source2.com"],
  "imagePrompts": [
    "Mô tả CỤ THỂ scene minh họa H2 section đầu (tiếng Anh, 20-30 từ, dựa trên NỘI DUNG THỰC TẾ của H2 đó)",
    "Mô tả CỤ THỂ scene minh họa H2 section giữa (tiếng Anh, 20-30 từ, dựa trên NỘI DUNG THỰC TẾ của H2 đó)",
    "Mô tả CỤ THỂ scene minh họa H2 section cuối (tiếng Anh, 20-30 từ, dựa trên NỘI DUNG THỰC TẾ của H2 đó)"
  ],
  "contents": [
    { "type": "heading", "content": "Tiêu đề chính H1 (có từ khóa chính)", "level": 1 },
    { "type": "paragraph", "content": "Đoạn mở đầu giới thiệu (2-3 câu ngắn, có từ khóa). Giải thích tổng quan về chủ đề." },
    
    { "type": "heading", "content": "Phần 1: Tiêu đề H2 chi tiết", "level": 2 },
    { "type": "paragraph", "content": "Đoạn văn 1 giải thích chi tiết (2-3 câu)" },
    { "type": "paragraph", "content": "Đoạn văn 2 bổ sung thông tin (2-3 câu)" },
    { "type": "heading", "content": "Tiểu mục H3 cụ thể", "level": 3 },
    { "type": "paragraph", "content": "Chi tiết về tiểu mục (2-3 câu)" },
    { "type": "list", "content": "- Điểm 1 chi tiết\\n- Điểm 2 chi tiết\\n- Điểm 3 chi tiết\\n- Điểm 4 chi tiết" },
    { "type": "paragraph", "content": "Giải thích thêm sau list (2-3 câu)" },
    
    { "type": "heading", "content": "Phần 2: Tiêu đề H2 khác", "level": 2 },
    { "type": "paragraph", "content": "Nội dung chi tiết phần 2 (2-3 câu)" },
    { "type": "paragraph", "content": "Thêm thông tin quan trọng (2-3 câu)" },
    { "type": "heading", "content": "Tiểu mục H3 bổ sung", "level": 3 },
    { "type": "list", "content": "- Chi tiết 1\\n- Chi tiết 2\\n- Chi tiết 3\\n- Chi tiết 4" },
    { "type": "paragraph", "content": "Giải thích ý nghĩa (2-3 câu)" },
    
    { "type": "heading", "content": "Phần 3: Tiêu đề H2 nữa", "level": 2 },
    { "type": "paragraph", "content": "Nội dung phần 3 (2-3 câu)" },
    { "type": "paragraph", "content": "Bổ sung chi tiết (2-3 câu)" },
    { "type": "list", "content": "- Hướng dẫn 1\\n- Hướng dẫn 2\\n- Hướng dẫn 3" },
    
    { "type": "heading", "content": "Phần 4: Lời khuyên và lưu ý", "level": 2 },
    { "type": "paragraph", "content": "Các lời khuyên quan trọng (2-3 câu)" },
    { "type": "list", "content": "- Lưu ý 1\\n- Lưu ý 2\\n- Lưu ý 3\\n- Lưu ý 4" },
    { "type": "paragraph", "content": "Giải thích thêm (2-3 câu)" },
    
    { "type": "heading", "content": "Kết luận", "level": 2 },
    { "type": "paragraph", "content": "Tóm tắt nội dung chính (2-3 câu)" },
    { "type": "paragraph", "content": "Khuyến khích và kêu gọi hành động (2-3 câu)" }
  ]
}

QUY TẮC QUAN TRỌNG:
1. Nội dung PHẢI từ 1500-2000 TỪ (ít nhất 25-30 paragraphs và lists)
2. Ít nhất 5-7 sections H2, mỗi H2 có 2-4 paragraphs
3. Mỗi paragraph: 2-3 câu, khoảng 40-60 từ
4. List items: 4-6 items mỗi list, chi tiết cụ thể
5. **imagePrompts: 3-4 prompts CỰC KỲ CỤ THỂ (tiếng Anh) - CẦN ĐỌC KỸ NỘI DUNG BÀI VIẾT:**
   - **QUAN TRỌNG:** Đọc kỹ nội dung THỰC TẾ của từng H2 section trước khi tạo prompt
   - Mỗi image prompt phải minh họa CHÍNH XÁC nội dung trong H2 section tương ứng
   - Bao gồm: specific subject (dựa vào nội dung), detailed setting, exact mood, precise colors, specific action
   - PHẢI đề cập đến CHỦ ĐỀ CỤ THỂ của section (không chung chung)
   
   **VÍ DỤ TỐT (nếu H2 là "Dinh dưỡng tuần 28"):**
    "Vietnamese pregnant woman at 28 weeks preparing healthy meal in modern kitchen, fresh vegetables and fruits on counter, colorful salad bowl, holding nutrition guide book, bright natural window light, organized kitchen setting, warm smile, professional photo"
   
   **VÍ DỤ XẤU (quá chung chung):**
    "Pregnant woman at home" 
    "Woman with baby bump"
   
   **QUY TẮC TẠO PROMPTS:**
   - Prompt 1 → Đọc H2 section đầu tiên → Tạo image minh họa ĐÚNG nội dung section đó
   - Prompt 2 → Đọc H2 section giữa → Tạo image minh họa ĐÚNG nội dung section đó  
   - Prompt 3 → Đọc H2 section cuối → Tạo image minh họa ĐÚNG nội dung section đó
   
   **VD CỤ THỂ theo TOPIC:**
   - Nếu section về "Khám thai": → "Vietnamese woman having prenatal checkup with female doctor, ultrasound monitor showing fetus, medical clinic setting..."
   - Nếu section về "Tập yoga": → "Pregnant Vietnamese woman doing prenatal yoga pose on mat, home living room, peaceful morning light..."
   - Nếu section về "Chuẩn bị đồ dùng": → "Pregnant woman organizing baby clothes and supplies in nursery room, pastel colored baby items..."
6. Cấu trúc heading: H1 (1 lần) → H2 (5-7 lần) → H3 (khi cần)
7. Từ khóa chính xuất hiện trong: title, H1, đoạn đầu, metaDescription
8. Meta description: 140-160 ký tự
9. articleId: slug không dấu
10. Chuyên nghiệp, chi tiết, đầy đủ thông tin về thai sản/gia đình

**VÍ DỤ CỤ THỂ: Nếu topic là "Tuần 28 thai kỳ"**
- H2 section 1: "Sự phát triển của thai nhi tuần 28" 
  → imagePrompt 1: "Vietnamese pregnant woman at 28 weeks pregnancy lying on bed reading ultrasound results, showing baby bump, modern bedroom with natural morning light, medical documents and pregnancy journal on bedside table, peaceful happy expression, soft pastel colors, professional photo"

- H2 section 4: "Chế độ dinh dưỡng mẹ bầu 28 tuần"
  → imagePrompt 2: "Vietnamese pregnant woman at 28 weeks preparing healthy nutritious meal in bright modern kitchen, fresh colorful vegetables fruits salmon on marble counter, nutrition guide book opened, cooking healthy food, organized clean setting, natural window light, professional photo"

- H2 section 6: "Bài tập thể dục an toàn"
  → imagePrompt 3: "Vietnamese pregnant woman at 28 weeks doing prenatal yoga exercise on pink mat in home living room, gentle stretching pose, comfortable sportswear, calm peaceful morning atmosphere, plants in background, soft natural light, professional photo"

CHỈ trả về JSON, không text khác.`;

    
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Bạn là chuyên gia thai sản & SEO 2024. 

NHIỆM VỤ:
1. Tạo bài viết CHI TIẾT với cấu trúc rõ ràng (5-7 H2 sections)
2. **QUAN TRỌNG:** Sau khi viết xong nội dung, ĐỌC KỸ LẠI từng H2 section
3. **Tạo imagePrompts CHÍNH XÁC (TUYỆT ĐỐI KHÔNG CHUNG CHUNG):**
   - Mỗi prompt phải mô tả CỤ THỂ scene minh họa cho NỘI DUNG THỰC TẾ của H2 section tương ứng
   - Prompt 1 minh họa H2 section đầu tiên → Đọc kỹ H2 này, tạo prompt dựa trên NỘI DUNG CỤ THỂ
   - Prompt 2 minh họa H2 section giữa → Đọc kỹ H2 này, tạo prompt dựa trên NỘI DUNG CỤ THỂ
   - Prompt 3 minh họa H2 section cuối → Đọc kỹ H2 này, tạo prompt dựa trên NỘI DUNG CỤ THỂ
   - Mỗi prompt: 20-30 từ tiếng Anh, bao gồm: subject + specific action + detailed setting + mood + colors
4. **Ví dụ:** Nếu H2 là "Dinh dưỡng tuần 28" → Prompt PHẢI đề cập "preparing healthy meal, vegetables, nutrition"
   KHÔNG ĐƯỢC viết chung chung như "pregnant woman at home"

OUTPUT: CHỈ trả lời bằng JSON format hợp lệ, KHÔNG thêm text giải thích, KHÔNG dùng <think> tags. CHỈ JSON thuần túy.`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      model: 'qwen/qwen3-32b',
      temperature: 0.3,
      max_completion_tokens: 8000,
      top_p: 0.9,
      stream: false,
    });

    const responseText = chatCompletion.choices[0]?.message?.content || '';

    // Parse JSON response
    let generatedData;
    try {
      let jsonText = responseText.trim();
      
      // Remove <think> tags and content
      jsonText = jsonText.replace(/<think>[\s\S]*?<\/think>/gi, '');
      
      // Remove markdown code blocks
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Extract JSON object (greedy match to get complete object)
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonText = jsonMatch[0];
      }
      
      // Fix common JSON errors from AI
      // Fix "type: "value" → "type": "value"
      jsonText = jsonText.replace(/"(\w+):\s*"/g, '"$1": "');
      
      // Fix missing closing quotes before colons
      jsonText = jsonText.replace(/"\s*:\s*"/g, '": "');
      
      // Validate basic JSON structure
      const braceCount = (jsonText.match(/\{/g) || []).length;
      const closeBraceCount = (jsonText.match(/\}/g) || []).length;
      if (braceCount !== closeBraceCount) {
      }
      
      
      generatedData = JSON.parse(jsonText);
    } catch (parseError) {
      throw new Error('AI generated invalid JSON format. Please try again.');
    }

    // Validate required fields
    if (!generatedData.articleId || !generatedData.title || !generatedData.contents) {
      throw new Error('AI response missing required fields');
    }

    
    // Generate images using Gemini if imagePrompts exist
    const imageUrls = [];
    if (Array.isArray(generatedData.imagePrompts) && generatedData.imagePrompts.length > 0) {
      
      for (let i = 0; i < Math.min(generatedData.imagePrompts.length, 3); i++) {
        const prompt = generatedData.imagePrompts[i];
        
        try {
          const imageUrl = await generateImageWithGemini(prompt);
          imageUrls.push(imageUrl);
        } catch (error) {
          // Don't add fallback - let article generation fail if images fail
          throw new Error(`Image generation failed for prompt "${prompt}": ${error.message}`);
        }
      }
      
      imageUrls.forEach((url, idx) => {
      });
    }

    // Insert images into contents array at strategic positions
    const contents = Array.isArray(generatedData.contents) ? [...generatedData.contents] : [];
    
    if (imageUrls.length > 0 && contents.length > 0) {
      
      // Calculate all positions FIRST (before any insertions)
      const positions = [];
      
      // Position 1: After first H2 section (after first paragraph following H2)
      const firstH2Index = contents.findIndex(block => block.type === 'heading' && block.level === 2);
      
      if (firstH2Index !== -1 && firstH2Index + 2 < contents.length) {
        positions.push({ index: firstH2Index + 2, image: imageUrls[0], name: 'Image 1 (after first H2)' });
      } else {
        // Fallback: insert after 3rd block if available
        if (contents.length >= 4) {
          positions.push({ index: 3, image: imageUrls[0], name: 'Image 1 (fallback position 3)' });
        }
      }
      
      // Position 2: Middle of article
      if (imageUrls.length > 1 && contents.length > 10) {
        const middleIndex = Math.floor(contents.length / 2);
        // Make sure not too close to position 1
        if (!positions.some(p => Math.abs(p.index - middleIndex) < 5)) {
          positions.push({ index: middleIndex, image: imageUrls[1], name: 'Image 2 (middle)' });
        } else {
        }
      }
      
      // Position 3: Near end (before conclusion)
      if (imageUrls.length > 2 && contents.length > 15) {
        const endIndex = contents.length - 4; // Before "Kết luận"
        // Make sure not too close to previous positions
        if (!positions.some(p => Math.abs(p.index - endIndex) < 5)) {
          positions.push({ index: endIndex, image: imageUrls[2], name: 'Image 3 (near end)' });
        } else {
        }
      }
      
      // Sort positions in REVERSE order (insert from end to start)
      // This way, earlier insertions don't affect later positions
      positions.sort((a, b) => b.index - a.index);
      
      
      // Insert images at calculated positions
      positions.forEach(({ index, image, name }, idx) => {
        contents.splice(index, 0, {
          type: 'image',
          content: image,
          level: 1,
        });
      });

    }

    // Add default values with SEO fields
    // DEBUG: Check thumbnail assignment
    const thumbnailValue = imageUrls[0] || generatedData.thumbnail || 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=800';
    
    const result = {
      articleId: generatedData.articleId,
      categoryId: categoryId,
      title: generatedData.title,
      description: generatedData.description || '',
      metaDescription: generatedData.metaDescription || generatedData.description?.substring(0, 160) || '',
      focusKeyword: generatedData.focusKeyword || topic,
      thumbnail: thumbnailValue,
      tags: Array.isArray(generatedData.tags) ? generatedData.tags : [],
      references: Array.isArray(generatedData.references) ? generatedData.references : [],
      contents: contents,
      order: 0,
      allowComments: true,
      slug: generatedData.articleId,
    };
    
    // Immediately stringify to capture exact value
    
    // Deep clone to prevent mutations
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw error;
  }
}

/**
 * Generate article thumbnail image
 * Uses generateImageWithGemini (Imagine.art with Pollinations.ai fallback)
 * @param {Object} params - Image generation parameters
 * @param {string} params.topic - Article topic for image context
 * @param {string} params.title - Article title
 * @param {string} params.style - Image style (photorealistic, illustration, minimalist)
 * @returns {Promise<Object>} Generated image data
 */
async function generateThumbnail({ topic, title, style = 'photorealistic' }) {
  try {

    // Create descriptive prompt based on style
    let stylePrompt = '';
    switch (style) {
      case 'illustration':
        stylePrompt = 'Soft watercolor illustration style, warm pastel colors, gentle and caring atmosphere';
        break;
      case 'minimalist':
        stylePrompt = 'Clean minimalist design, simple shapes, soft gradients, modern and professional';
        break;
      case 'photorealistic':
      default:
        stylePrompt = 'High-quality photorealistic image, natural lighting, warm and inviting atmosphere';
        break;
    }

    const imagePrompt = `${stylePrompt}. Theme: ${topic}. Context: ${title}. 
Scene: Pregnant woman or young mother in a peaceful, caring environment. 
Mood: Warm, supportive, professional, trustworthy. 
Colors: Soft pastels (pink, blue, cream), natural tones. 
Setting: Clean, bright, comfortable home or medical setting. 
No text overlay. Family-friendly. Vietnamese cultural context.`;


    // Use Imagine.art with Pollinations.ai fallback
    const imageUrl = await generateImageWithGemini(imagePrompt);


    // Return structured response
    return {
      success: true,
      message: 'Thumbnail generated successfully',
      prompt: imagePrompt,
      imageUrl: imageUrl,
    };
  } catch (error) {
    throw error;
  }
}

module.exports = {
  generateArticle,
  generateThumbnail,
};
