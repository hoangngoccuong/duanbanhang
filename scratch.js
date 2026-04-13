require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemma-3-1b-it' });
const prompt = `Hãy viết một bài báo chuyên nghiệp về chủ đề: 'Bóng đá'.
YÊU CẦU ĐỊNH DẠNG CỰC KỲ NGHIÊM NGẶT:
Trả về duy nhất một đối tượng JSON nguyên bản. Không viết chữ dẫn đầu, không bọc trong dấu \`\`\`json.
Trường 'content' PHẢI là chuỗi HTML trên một dòng duy nhất (không được nhấn Enter xuống dòng giữa chừng).
Trong 'content', sử dụng:
<h2 class='text-xl font-bold mt-4 mb-2'> cho các mục lớn (tiêu đề phụ).
<p class='mb-4 leading-relaxed text-gray-700'> cho các đoạn văn để đảm bảo cách dòng đẹp.
<ul class='list-disc ml-5 mb-4'><li>...</li></ul> cho các danh sách liệt kê ý chính.
Sử dụng thẻ <strong> cho các từ khóa quan trọng.
Tuyệt đối không dùng ký tự xuống dòng thực tế (Enter), phải dùng thẻ <br> nếu muốn xuống dòng trong cùng một đoạn.
Sử dụng dấu chấm, phẩy đúng quy tắc tiếng Việt.
Cấu trúc JSON mẫu:
{"title": "Tiêu đề", "excerpt": "Tóm tắt ngắn", "category": "Phân loại", "content": "<h2 class='text-xl font-bold mt-4 mb-2'>Mục 1</h2><p class='mb-4 leading-relaxed text-gray-700'>Đoạn văn có <strong>từ khóa</strong>.</p>"}
`;
model.generateContent(prompt).then(res => {
  const responseText = res.response.text();
  console.log('--- ORIGINAL OUTPUT START ---');
  console.log(responseText);
  console.log('--- ORIGINAL OUTPUT END ---');
  
  let cleanedJSON = responseText;
  const firstBrace = cleanedJSON.indexOf('{');
  const lastBrace = cleanedJSON.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleanedJSON = cleanedJSON.substring(firstBrace, lastBrace + 1);
  }
  cleanedJSON = cleanedJSON.replace(/\r?\n|\r/g, ' ').trim();
  console.log('--- CLEANED JSON START ---');
  console.log(cleanedJSON);
  console.log('--- CLEANED JSON END ---');
  
  try {
    JSON.parse(cleanedJSON);
    console.log('SUCCESS: Parse OK');
  } catch(e) {
    console.error('ERROR:', e.message);
  }
}).catch(err => console.error(err));
