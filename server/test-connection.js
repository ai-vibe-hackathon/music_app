// Test if Node.js can make HTTPS connections
const https = require('https');

console.log('Testing Node.js HTTPS connectivity...\n');

// Test 1: Google
console.log('Test 1: Connecting to Google...');
https.get('https://www.google.com', (res) => {
  console.log('✓ Google connection successful! Status:', res.statusCode);

  // Test 2: YouTube
  console.log('\nTest 2: Connecting to YouTube...');
  https.get('https://www.youtube.com', (res2) => {
    console.log('✓ YouTube connection successful! Status:', res2.statusCode);
    console.log('\n✅ All tests passed! Node.js can make HTTPS connections.');
    process.exit(0);
  }).on('error', (e) => {
    console.error('✗ YouTube connection failed:', e.code, e.message);
    console.log('\n❌ Network permissions still blocked for Node.js');
    process.exit(1);
  });

}).on('error', (e) => {
  console.error('✗ Google connection failed:', e.code, e.message);
  console.log('\n❌ Network permissions still blocked for Node.js');
  console.log('\nPlease follow these steps:');
  console.log('1. Run: xattr -c /opt/homebrew/bin/node');
  console.log('2. System Settings → Privacy & Security → Full Disk Access');
  console.log('3. Add Terminal.app and enable it');
  console.log('4. Restart Terminal and try again');
  process.exit(1);
});
