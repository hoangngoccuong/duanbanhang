const https = require('https');
require('dotenv').config();

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY || API_KEY.includes('your_gemini_api_key')) {
    console.error('LỖI: Chưa có API_KEY trong file .env');
    process.exit(1);
}

console.log('Đang kiểm tra API Key và lấy danh sách các Model bằng chuẩn REST...');

const options = {
    hostname: 'generativelanguage.googleapis.com',
    port: 443,
    path: `/v1beta/models?key=${API_KEY}`,
    method: 'GET'
};

const req = https.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.error) {
                console.error('\nLỖI TỪ GOOGLE API:', json.error.message);
                console.error('Trạng thái:', json.error.status);
            } else if (json.models) {
                console.log('\nTHÀNH CÔNG! API Key của bạn hỗ trợ các model sau:');
                json.models.forEach(m => {
                    // console.log(`- ${m.name.replace('models/', '')}`);
                    if(m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')) {
                        console.log(`- ${m.name.replace('models/', '')} (Hỗ trợ viết bài)`);
                    }
                });
                console.log('\n=> Hãy lấy đúng 1 tên model có chữ (Hỗ trợ viết bài) ở trên và dán vào file articles.service.ts thay thế cho gemini-1.5-flash');
            } else {
                console.log('Phản hồi không xác định:', json);
            }
        } catch (e) {
            console.error('Lỗi khi parse dữ liệu:', e);
        }
    });
});

req.on('error', (e) => {
    console.error('Lỗi mạng kết nối:', e.message);
});

req.end();
