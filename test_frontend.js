const axios = require('axios');

async function test() {
  try {
    // We need to login as admin to get the cookie
    const loginRes = await axios.post('http://localhost:8000/api/v1/users/auth/login/', {
      email: 'admin@gmail.com',
      password: 'admin' // Assuming this is the password based on standard setups
    });
    
    const cookies = loginRes.headers['set-cookie'];
    
    // Now fetch categories with tenant ID
    // 1e7a3eb0-2442-4f05-89f4-2794c48cf37c is usually the tenant ID if not we will fetch it
    
    // Let's first get tenants
    const tenantsRes = await axios.get('http://localhost:8000/api/v1/platform-admin/tenants/', {
      headers: { Cookie: cookies.join(';') }
    });
    
    const panzuShop = tenantsRes.data.results.find(t => t.name === 'PANZU SHOP');
    
    const res = await axios.get('http://localhost:8000/api/v1/products/categories/', {
      headers: {
        Cookie: cookies.join(';'),
        'X-Tenant-ID': panzuShop.id
      }
    });
    console.log('Categories data:', JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}
test();
