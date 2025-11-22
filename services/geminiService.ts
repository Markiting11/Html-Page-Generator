import { GoogleGenAI } from "@google/genai";
import { GenerationModel } from "../types";

// Helper to strip markdown code blocks if Gemini adds them
const cleanHtmlOutput = (text: string): string => {
  return text.replace(/```html/g, '').replace(/```/g, '').trim();
};

export const generateSeoPage = async (
  imageBase64: string,
  imageMimeType: string,
  keyword: string,
  location: string,
  targetUrl: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Fallback URL if user didn't provide one
  const safeLink = targetUrl && targetUrl.trim() !== "" ? targetUrl : "#";

  const prompt = `
    You are an expert Senior Frontend Engineer and SEO Specialist. 
    
    TASK:
    1. Analyze the visual design, layout, and color palette of the provided reference image.
    2. Create a SINGLE standalone HTML file that replicates this design style using Tailwind CSS (loaded via CDN).
    3. The content of the page must be heavily SEO optimized for the specific Keyword: "${keyword}" and Location: "${location}".
    
    REQUIREMENTS:
    - Structure: Use semantic HTML5.
    - Styling: Use Tailwind CSS via CDN script tag (<script src="https://cdn.tailwindcss.com"></script>). Do NOT write custom CSS in <style> tags unless absolutely necessary for animations, use Tailwind classes.
    - Font: Use a nice Google Font (e.g., Inter, Poppins) imported via link tag.
    
    - IMAGES (CRITICAL): 
      Do NOT use static placeholders like picsum.photos.
      You MUST use the following dynamic AI image generation URL format for all images (banners, services, about section):
      Format: "https://image.pollinations.ai/prompt/{english_description_of_image}%20{keyword}?width={width}&height={height}&nologo=true"
      
      Example: If the keyword is "Plumber" and you need a hero background:
      src="https://image.pollinations.ai/prompt/professional%20plumber%20fixing%20modern%20bathroom%20high%20quality%20photorealistic?width=1920&height=1080&nologo=true"
      
      Ensure the description in the URL describes the scene visually so the generated image is high quality and relevant to "${keyword}".
    
    - LINKING (CRITICAL):
      Anywhere there is a "Call to Action" button (e.g., "Contact Us", "Get Quote", "Book Now", "Learn More") or the main Logo, set the href attribute to: "${safeLink}".
      Ensure these buttons are placed prominently in the Hero section, Navbar, and Footer.

    - Text Content: Write compelling, sales-oriented copy. The H1 must include "${keyword} in ${location}". Meta tags (title, description) should be optimized for the keyword/location.
    - Responsiveness: The page must be fully responsive (mobile-first).
    
    OUTPUT:
    Return ONLY the raw HTML code. Do not wrap it in markdown blocks. Start directly with <!DOCTYPE html>.
  `;

  try {
    const response = await ai.models.generateContent({
      model: GenerationModel.FLASH,
      contents: {
        parts: [
            {
                inlineData: {
                    mimeType: imageMimeType,
                    data: imageBase64
                }
            },
            { text: prompt }
        ]
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response generated");
    
    return cleanHtmlOutput(text);

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};