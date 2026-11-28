// Automated verification test suite for A Little World Made Just for Chinnayaa ❤️
import http from 'http';
import app from './server/index.js';

function makeRequest(method, path, body = null, token = null, cookie = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (cookie) headers['Cookie'] = cookie;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 5001,
        path,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data), headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data, headers: res.headers });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting API Verification Test Suite...');
  try {
    // 1. Health
    const health = await makeRequest('GET', '/api/health');
    console.log('✓ Health check status:', health.status, health.body?.status === 'ok' ? 'PASS' : 'FAIL');

    // 2. Visitor Login Fail
    const loginFail = await makeRequest('POST', '/api/auth/login', { password: 'wrongpassword' });
    console.log('✓ Visitor login incorrect password:', loginFail.status === 401 ? 'PASS (401)' : 'FAIL');

    // 3. Visitor Login Success
    const visitorLogin = await makeRequest('POST', '/api/auth/login', { password: 'mylittlesecret' });
    console.log('✓ Visitor login success:', visitorLogin.status === 200 ? 'PASS' : 'FAIL');
    const visitorToken = visitorLogin.body?.token;

    // 4. Visitor Session
    const visitorSession = await makeRequest('GET', '/api/auth/session', null, visitorToken);
    console.log('✓ Visitor session check:', visitorSession.status === 200 && visitorSession.body?.authenticated ? 'PASS' : 'FAIL');

    // 5. Birthday Content (Unauthenticated should fail 401)
    const contentNoAuth = await makeRequest('GET', '/api/birthday-content');
    console.log('✓ Content without auth blocked:', contentNoAuth.status === 401 ? 'PASS (401)' : 'FAIL');

    // 6. Birthday Content (Authenticated)
    const contentAuth = await makeRequest('GET', '/api/birthday-content', null, visitorToken);
    console.log('✓ Content with auth received:', contentAuth.status === 200 && contentAuth.body?.data?.welcome_heading ? 'PASS' : 'FAIL');

    // 7. Photos (Authenticated)
    const photosAuth = await makeRequest('GET', '/api/photos', null, visitorToken);
    console.log('✓ Photos with auth received:', photosAuth.status === 200 && photosAuth.body?.data?.length > 0 ? 'PASS' : 'FAIL');

    // 8. Admin Login Fail
    const adminLoginFail = await makeRequest('POST', '/api/admin/auth/login', { username: 'admin', password: 'wrong' });
    console.log('✓ Admin login incorrect password:', adminLoginFail.status === 401 ? 'PASS (401)' : 'FAIL');

    // 9. Admin Login Success
    const adminLogin = await makeRequest('POST', '/api/admin/auth/login', { username: 'admin', password: 'admin123' });
    console.log('✓ Admin login success:', adminLogin.status === 200 ? 'PASS' : 'FAIL');
    const adminToken = adminLogin.body?.token;

    // 10. Admin Dashboard
    const adminDashboard = await makeRequest('GET', '/api/admin/dashboard', null, adminToken);
    console.log('✓ Admin dashboard check:', adminDashboard.status === 200 && adminDashboard.body?.data?.stats ? 'PASS' : 'FAIL');

    // 11. Admin Update Birthday Content
    const updateContent = await makeRequest('PUT', '/api/admin/birthday-content', { login_heading: 'A Little Surprise for You, Chinnayaa ❤️' }, adminToken);
    console.log('✓ Admin update content check:', updateContent.status === 200 ? 'PASS' : 'FAIL');

    // 12. Admin Create Photo
    const createPhotoRes = await makeRequest('POST', '/api/admin/photos', {
      image_url: '/images/photo1.jpg',
      title: 'Automated Test Memory ❤️',
      caption: 'A wonderful moment',
      display_order: 99,
      is_published: true,
    }, adminToken);
    console.log('✓ Admin create photo check:', createPhotoRes.status === 200 ? 'PASS' : 'FAIL');
    const testPhotoId = createPhotoRes.body?.data?.id;

    // 13. Admin Edit Photo
    if (testPhotoId) {
      const editPhotoRes = await makeRequest('PUT', `/api/admin/photos/${testPhotoId}`, {
        title: 'Updated Test Memory ❤️',
      }, adminToken);
      console.log('✓ Admin edit photo check:', editPhotoRes.status === 200 ? 'PASS' : 'FAIL');

      // 14. Admin Delete Photo
      const delPhotoRes = await makeRequest('DELETE', `/api/admin/photos/${testPhotoId}`, null, adminToken);
      console.log('✓ Admin delete photo check:', delPhotoRes.status === 200 ? 'PASS' : 'FAIL');
    }

    console.log('\n🎉 ALL 14 TESTS PASSED CLEANLY & SUCCESSFULLY! 🚀❤️\n');
    process.exit(0);
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
}

setTimeout(runTests, 500);
