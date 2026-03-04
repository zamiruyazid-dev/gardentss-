/**
 * Test DOD Real API Endpoints
 * Run this to verify the new DOD real database API is working
 */

const API_BASE = 'http://localhost:5000/api';

// Test with authentication
const TOKEN = process.env.TEST_TOKEN || '';

async function testAPI() {
  console.log('🧪 Testing DOD Real API Endpoints...\n');

  const headers = {
    'Content-Type': 'application/json',
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  };

  try {
    // Test 1: Dashboard Stats
    console.log('1️⃣ Testing /dod-real/dashboard/stats...');
    const statsRes = await fetch(`${API_BASE}/dod-real/dashboard/stats`, { headers });
    const statsData = await statsRes.json();
    console.log('   Status:', statsRes.status);
    console.log('   Success:', statsData.success);
    if (statsData.success) {
      console.log('   Total Students:', statsData.stats?.students?.total_students);
    }
    console.log('');

    // Test 2: Get All Students
    console.log('2️⃣ Testing /dod-real/students/all...');
    const studentsRes = await fetch(`${API_BASE}/dod-real/students/all?limit=5`, { headers });
    const studentsData = await studentsRes.json();
    console.log('   Status:', studentsRes.status);
    console.log('   Success:', studentsData.success);
    if (studentsData.success) {
      console.log('   Total:', studentsData.pagination?.total);
      console.log('   Sample Students:', studentsData.students?.slice(0, 3).map((s: any) => `${s.first_name} ${s.last_name}`).join(', '));
    }
    console.log('');

    // Test 3: Students by Level
    console.log('3️⃣ Testing /dod-real/students/by-level/1...');
    const levelRes = await fetch(`${API_BASE}/dod-real/students/by-level/1?limit=5`, { headers });
    const levelData = await levelRes.json();
    console.log('   Status:', levelRes.status);
    console.log('   Success:', levelData.success);
    if (levelData.success) {
      console.log('   Students:', levelData.students?.length);
    }
    console.log('');

    // Test 4: Students by Trade
    console.log('4️⃣ Testing /dod-real/students/by-trade/SOD...');
    const tradeRes = await fetch(`${API_BASE}/dod-real/students/by-trade/SOD?limit=5`, { headers });
    const tradeData = await tradeRes.json();
    console.log('   Status:', tradeRes.status);
    console.log('   Success:', tradeData.success);
    if (tradeData.success) {
      console.log('   Students:', tradeData.students?.length);
    }
    console.log('');

    // Test 5: Trades and Levels
    console.log('5️⃣ Testing /dod-real/trades-levels...');
    const tradesRes = await fetch(`${API_BASE}/dod-real/trades-levels`, { headers });
    const tradesData = await tradesRes.json();
    console.log('   Status:', tradesRes.status);
    console.log('   Success:', tradesData.success);
    if (tradesData.success) {
      console.log('   Trades:', tradesData.trades?.map((t: any) => t.trade_name).join(', '));
      console.log('   Levels:', tradesData.levels?.map((l: any) => `L${l.level_number}${l.level_suffix || ''}`).join(', '));
    }
    console.log('');

    // Test 6: Search Students
    console.log('6️⃣ Testing /dod-real/students/search?q=john...');
    const searchRes = await fetch(`${API_BASE}/dod-real/students/search?q=john&limit=5`, { headers });
    const searchData = await searchRes.json();
    console.log('   Status:', searchRes.status);
    console.log('   Success:', searchData.success);
    if (searchData.success) {
      console.log('   Results:', searchData.students?.length);
    }
    console.log('');

    // Test 7: At-Risk Students
    console.log('7️⃣ Testing /dod-real/students/at-risk?type=conduct...');
    const atRiskRes = await fetch(`${API_BASE}/dod-real/students/at-risk?type=conduct`, { headers });
    const atRiskData = await atRiskRes.json();
    console.log('   Status:', atRiskRes.status);
    console.log('   Success:', atRiskData.success);
    if (atRiskData.success) {
      console.log('   At-Risk Students:', atRiskData.count);
    }
    console.log('');

    // Test 8: Discipline Records
    console.log('8️⃣ Testing /dod-real/discipline/records...');
    const disciplineRes = await fetch(`${API_BASE}/dod-real/discipline/records?limit=5`, { headers });
    const disciplineData = await disciplineRes.json();
    console.log('   Status:', disciplineRes.status);
    console.log('   Success:', disciplineData.success);
    if (disciplineData.success) {
      console.log('   Records:', disciplineData.count);
    }
    console.log('');

    // Test 9: Leave Records
    console.log('9️⃣ Testing /dod-real/leave/records...');
    const leaveRes = await fetch(`${API_BASE}/dod-real/leave/records?limit=5`, { headers });
    const leaveData = await leaveRes.json();
    console.log('   Status:', leaveRes.status);
    console.log('   Success:', leaveData.success);
    if (leaveData.success) {
      console.log('   Records:', leaveData.count);
    }
    console.log('');

    // Test 10: Student Count
    console.log('🔟 Testing /dod-real/students/count...');
    const countRes = await fetch(`${API_BASE}/dod-real/students/count`, { headers });
    const countData = await countRes.json();
    console.log('   Status:', countRes.status);
    console.log('   Success:', countData.success);
    if (countData.success) {
      console.log('   Count:', countData.count);
    }
    console.log('');

    console.log('✅ All tests completed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run tests
testAPI();
